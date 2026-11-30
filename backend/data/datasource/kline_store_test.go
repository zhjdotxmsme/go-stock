package datasource

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/glebarez/sqlite"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"

	"go-stock/backend/db"
	"go-stock/backend/models"
	"go-stock/backend/stockcode"
	"go-stock/backend/util/timeutil"
)

func setupInMemoryDB(t *testing.T) *gorm.DB {
	conn, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	require.NoError(t, err)
	require.NoError(t, conn.AutoMigrate(&models.KLineBar{}))
	return conn
}

func TestQueryUpsertAndMissing(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	ctx := context.Background()
	store := NewKLineStore()

	bars := []models.KLineBar{
		{StockCode: "sh600519", Period: "day", TradeDate: "2024-01-02", Adjusted: false, Open: 100, High: 105, Low: 98, Close: 102, Volume: 1000, Amount: 100000, Source: "test"},
		{StockCode: "sh600519", Period: "day", TradeDate: "2024-01-03", Adjusted: false, Open: 102, High: 106, Low: 100, Close: 104, Volume: 1200, Amount: 120000, Source: "test"},
		{StockCode: "sh600519", Period: "day", TradeDate: "2024-01-05", Adjusted: false, Open: 104, High: 108, Low: 102, Close: 106, Volume: 1100, Amount: 110000, Source: "test"},
	}

	err := store.UpsertKLines(ctx, bars)
	require.NoError(t, err)

	queried, err := store.QueryKLines(ctx, "sh600519", "day", "2024-01-02", "2024-01-05", false)
	require.NoError(t, err)
	assert.Len(t, queried, 3)
	assert.Equal(t, "2024-01-02", queried[0].TradeDate)
	assert.Equal(t, "2024-01-03", queried[1].TradeDate)
	assert.Equal(t, "2024-01-05", queried[2].TradeDate)

	upsertDup := []models.KLineBar{
		{StockCode: "sh600519", Period: "day", TradeDate: "2024-01-03", Adjusted: false, Open: 999, High: 999, Low: 999, Close: 999, Volume: 999, Amount: 999, Source: "test"},
	}
	err = store.UpsertKLines(ctx, upsertDup)
	require.NoError(t, err)

	queried2, err := store.QueryKLines(ctx, "sh600519", "day", "2024-01-02", "2024-01-05", false)
	require.NoError(t, err)
	assert.Len(t, queried2, 3)
	assert.Equal(t, float64(999), queried2[1].Open)
}

func TestQueryKLinePageMixedCodeFormats(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	ctx := context.Background()
	store := NewKLineStore()
	bars := []models.KLineBar{
		{StockCode: "600519", Period: "day", TradeDate: "2024-01-01", Close: 100},
		{StockCode: "600519.SH", Period: "day", TradeDate: "2024-01-02", Close: 101},
		{StockCode: "sh600519", Period: "day", TradeDate: "2024-01-03", Close: 102},
		{StockCode: "sz000001", Period: "day", TradeDate: "2024-01-04", Close: 10},
	}
	for _, bar := range bars {
		require.NoError(t, db.Dao.Create(&bar).Error)
	}

	codes := stockcode.StockCodeCandidates("600519")
	first, total, err := store.QueryKLinePage(ctx, codes, "2024-01-01", "2024-12-31", 1, 2)
	require.NoError(t, err)
	assert.Equal(t, int64(3), total)
	require.Len(t, first, 2)
	assert.Equal(t, "2024-01-03", first[0].TradeDate)
	assert.Equal(t, "2024-01-02", first[1].TradeDate)

	last, total, err := store.QueryKLinePage(ctx, codes, "2024-01-01", "2024-12-31", 2, 2)
	require.NoError(t, err)
	assert.Equal(t, int64(3), total)
	require.Len(t, last, 1)
	assert.Equal(t, "2024-01-01", last[0].TradeDate)

	ranged, total, err := store.QueryKLinePage(ctx, codes, "2024-01-02", "2024-01-02", 1, 20)
	require.NoError(t, err)
	assert.Equal(t, int64(1), total)
	require.Len(t, ranged, 1)
	assert.Equal(t, "2024-01-02", ranged[0].TradeDate)
}

// TestUpsertSanitizesDirtyBars 回归：mootdx 指数脏数据（2099 年未来日期/无法解析日期）
// 必须被 UpsertKLines 丢弃，否则会污染 MAX(trade_date) 派生逻辑（khunter resolveTradeDate）。
func TestUpsertSanitizesDirtyBars(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	ctx := context.Background()
	store := NewKLineStore()

	bars := []models.KLineBar{
		{StockCode: "sz399006", Period: "day", TradeDate: "2099-02-11", Close: -3.39, Source: "mootdx_kline"},
		{StockCode: "sz399006", Period: "day", TradeDate: "not-a-date", Close: 1, Source: "mootdx_kline"},
		{StockCode: "sz399006", Period: "day", TradeDate: "0001-01-01", Close: 6.72, Source: "mootdx_kline"},
		{StockCode: "sz399006", Period: "day", TradeDate: "2024-01-03", Close: 1800, Source: "test"},
	}
	require.NoError(t, store.UpsertKLines(ctx, bars))

	var count int64
	require.NoError(t, db.Dao.Model(&models.KLineBar{}).Count(&count).Error)
	assert.Equal(t, int64(1), count, "只有合法日期的 bar 应入库")

	var latest string
	require.NoError(t, db.Dao.Model(&models.KLineBar{}).Where("period = ?", "day").
		Select("MAX(trade_date)").Scan(&latest).Error)
	assert.Equal(t, "2024-01-03", latest)
}

func TestLatestMarketTradeDatePrefersLatestBroadDay(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	older := timeutil.DateStr(time.Now().AddDate(0, 0, -3))
	newer := timeutil.DateStr(time.Now().AddDate(0, 0, -1))
	outlier := timeutil.TodayStr()
	for i := 0; i < 10; i++ {
		code := fmt.Sprintf("sh6000%02d", i)
		require.NoError(t, db.Dao.Create(&models.KLineBar{
			StockCode: code, Period: "day", TradeDate: older, Adjusted: true, Close: 1,
		}).Error)
		if i < 9 {
			require.NoError(t, db.Dao.Create(&models.KLineBar{
				StockCode: code, Period: "day", TradeDate: newer, Adjusted: true, Close: 1,
			}).Error)
		}
	}
	require.NoError(t, db.Dao.Create(&models.KLineBar{
		StockCode: "sh600519", Period: "day", TradeDate: outlier, Adjusted: true, Close: 1,
	}).Error)
	require.NoError(t, db.Dao.Create(&models.KLineBar{
		StockCode: "sh601108", Period: "day", TradeDate: "0001-01-01", Adjusted: true, Close: 6.72,
	}).Error)

	got := NewKLineStore().LatestMarketTradeDate(context.Background(), 45, 1)
	assert.Equal(t, newer, got, "覆盖面接近峰值时取最近一天，而不是股票数略多的更早一天，也不是单只离群或 0001-01-01")
}

func TestRecentMarketTradeDatesReturnsQualifiedDaysDescending(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	d1 := timeutil.DateStr(time.Now().AddDate(0, 0, -5))
	d2 := timeutil.DateStr(time.Now().AddDate(0, 0, -3))
	sparse := timeutil.DateStr(time.Now().AddDate(0, 0, -1))
	for i := range 10 {
		code := fmt.Sprintf("sh6000%02d", i)
		for _, d := range []string{d1, d2} {
			require.NoError(t, db.Dao.Create(&models.KLineBar{
				StockCode: code, Period: "day", TradeDate: d, Adjusted: true, Close: 1,
			}).Error)
		}
	}
	// 稀疏日（单只超前同步）不得入选市场日序列
	require.NoError(t, db.Dao.Create(&models.KLineBar{
		StockCode: "sh600519", Period: "day", TradeDate: sparse, Adjusted: true, Close: 1,
	}).Error)

	store := NewKLineStore()
	got := store.RecentMarketTradeDates(context.Background(), 45, 1, 10)
	assert.Equal(t, []string{d2, d1}, got, "降序返回覆盖达标的市场日，稀疏日排除")
	assert.Equal(t, d2, store.LatestMarketTradeDate(context.Background(), 45, 1),
		"LatestMarketTradeDate 与降序序列首日一致")
}

func TestPurgeInvalidTradeDates(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	require.NoError(t, db.Dao.Create(&models.KLineBar{StockCode: "sh601108", Period: "day", TradeDate: "0001-01-01", Adjusted: true, Close: 6}).Error)
	require.NoError(t, db.Dao.Create(&models.KLineBar{StockCode: "sz399006", Period: "day", TradeDate: "2099-02-11", Adjusted: true, Close: 1}).Error)
	require.NoError(t, db.Dao.Create(&models.KLineBar{StockCode: "sh600519", Period: "day", TradeDate: "2024-01-03", Adjusted: true, Close: 1}).Error)

	n, err := NewKLineStore().PurgeInvalidTradeDates(context.Background())
	require.NoError(t, err)
	assert.Equal(t, int64(2), n)

	var left []models.KLineBar
	require.NoError(t, db.Dao.Find(&left).Error)
	require.Len(t, left, 1)
	assert.Equal(t, "2024-01-03", left[0].TradeDate)
}

func TestFindMissingDateRanges(t *testing.T) {
	orig := db.Dao
	db.Dao = setupInMemoryDB(t)
	defer func() { db.Dao = orig }()

	ctx := context.Background()
	store := NewKLineStore()

	bars := []models.KLineBar{
		{StockCode: "sz000001", Period: "day", TradeDate: "2024-01-02", Adjusted: false, Open: 10, High: 11, Low: 9, Close: 10.5, Volume: 1000, Amount: 10000, Source: "test"},
		{StockCode: "sz000001", Period: "day", TradeDate: "2024-01-03", Adjusted: false, Open: 10.5, High: 11, Low: 10, Close: 10.8, Volume: 1000, Amount: 10000, Source: "test"},
		{StockCode: "sz000001", Period: "day", TradeDate: "2024-01-08", Adjusted: false, Open: 11, High: 12, Low: 10.5, Close: 11.5, Volume: 1000, Amount: 10000, Source: "test"},
	}
	require.NoError(t, store.UpsertKLines(ctx, bars))

	missing, err := store.FindMissingDateRanges(ctx, "sz000001", "day", "2024-01-02", "2024-01-09", false)
	require.NoError(t, err)

	if len(missing) > 0 {
		for _, r := range missing {
			t.Logf("missing range: %s - %s", r.Start, r.End)
		}
	}
}
