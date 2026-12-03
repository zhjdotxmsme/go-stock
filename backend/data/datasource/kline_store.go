package datasource

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"strings"
	"sync"
	"time"

	"go-stock/backend/db"
	"go-stock/backend/logger"
	"go-stock/backend/models"
	"go-stock/backend/stockcode"
	"go-stock/backend/util/timeutil"

	"github.com/go-resty/resty/v2"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// DateRange represents a missing date interval.
type DateRange struct {
	Start string `json:"start"`
	End   string `json:"end"`
}

// KLineStore provides SQLite-backed K-line persistence.
type KLineStore struct{}

// NewKLineStore creates a new KLineStore instance.
func NewKLineStore() *KLineStore {
	return &KLineStore{}
}

// QueryKLines returns bars for (code, period, adjusted) in [start, end].
// Uses StockCodeCandidates to handle historical data with mixed code formats.
func (s *KLineStore) QueryKLines(ctx context.Context, stockCode, period, startDate, endDate string, adjusted bool) ([]models.KLineBar, error) {
	candidates := stockcode.StockCodeCandidates(stockCode)
	periods := KLinePeriodCandidates(period)
	var bars []models.KLineBar
	err := db.Dao.WithContext(ctx).
		Where("stock_code IN ? AND period IN ? AND adjusted = ? AND trade_date BETWEEN ? AND ?",
			candidates, periods, adjusted, startDate, endDate).
		Order("trade_date ASC").
		Find(&bars).Error
	if err != nil {
		return nil, err
	}
	return sanitizeBars(bars), nil
}

// QueryKLinePage returns a page of bars, newest first. A nil stockCodes slice
// queries all stocks; a non-nil empty slice intentionally matches no rows.
// Empty dates fall back to the last 30 days so callers cannot accidentally scan
// the multi-million-row history table.
func (s *KLineStore) QueryKLinePage(ctx context.Context, stockCodes []string, startDate, endDate string, page, pageSize int) ([]models.KLineBar, int64, error) {
	if page <= 0 {
		page = 1
	}
	if pageSize <= 0 {
		pageSize = 20
	}
	if pageSize > 100 {
		pageSize = 100
	}
	if startDate == "" && endDate == "" {
		endDate = timeutil.TodayStr()
		startDate = timeutil.DaysAgoStr(30)
	}

	q := db.Dao.WithContext(ctx).Model(&models.KLineBar{})
	if stockCodes != nil {
		if len(stockCodes) == 0 {
			return []models.KLineBar{}, 0, nil
		}
		q = q.Where("stock_code IN ?", stockCodes)
	}
	if startDate != "" {
		q = q.Where("trade_date >= ?", startDate)
	}
	if endDate != "" {
		q = q.Where("trade_date <= ?", endDate)
	}

	var total int64
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	bars := make([]models.KLineBar, 0, pageSize)
	if err := q.Order("trade_date DESC, stock_code ASC, period ASC, adjusted DESC, id DESC").
		Offset((page - 1) * pageSize).
		Limit(pageSize).
		Find(&bars).Error; err != nil {
		return nil, 0, err
	}
	return bars, total, nil
}

// QueryKLinesPreferAdjusted 先查前复权日K，无数据时回退不复权（兼容历史导入）。
func (s *KLineStore) QueryKLinesPreferAdjusted(ctx context.Context, stockCode, period, startDate, endDate string) ([]models.KLineBar, error) {
	bars, err := s.QueryKLines(ctx, stockCode, period, startDate, endDate, true)
	if err != nil {
		return nil, err
	}
	if len(bars) > 0 {
		return bars, nil
	}
	return s.QueryKLines(ctx, stockCode, period, startDate, endDate, false)
}

// LatestMarketTradeDate 返回近 lookbackDays 内、覆盖面接近峰值的最近一个交易日。
// 不用全局 MAX：个别代码的脏日期或单只超前同步会把「市场日」拉到未来。
// 也不用「股票数最多的那一天」：国庆后首日往往比随后每个交易日多十几只（停牌/退市），
// 峰值会停在几周前，数据管理就会显示成数据只到那天。
// 规则：计数达到 minDistinct，且不少于峰值的 90%，这些日子里取最晚的一个。
func (s *KLineStore) LatestMarketTradeDate(ctx context.Context, lookbackDays, minDistinct int) string {
	if dates := s.RecentMarketTradeDates(ctx, lookbackDays, minDistinct, 1); len(dates) > 0 {
		return dates[0]
	}
	return fallbackLastWeekday()
}

// RecentMarketTradeDates 与 LatestMarketTradeDate 同一资格口径（≥minDistinct 且
// ≥峰值 90%），返回最近 limit 个达标交易日，按日期降序。供调用方从最近市场日
// 向前找首个满足其他条件（如日K同步就绪）的日期；无达标日返回 nil。
func (s *KLineStore) RecentMarketTradeDates(ctx context.Context, lookbackDays, minDistinct, limit int) []string {
	if lookbackDays <= 0 {
		lookbackDays = 45
	}
	if minDistinct <= 0 {
		minDistinct = 500
	}
	if limit <= 0 {
		limit = 10
	}
	end := timeutil.DateStr(time.Now().AddDate(0, 0, 1))
	start := timeutil.DaysAgoStr(lookbackDays)
	type row struct {
		TradeDate string
		C         int64
	}
	var rows []row
	err := db.Dao.WithContext(ctx).Raw(`
SELECT substr(trade_date, 1, 10) AS trade_date, COUNT(DISTINCT stock_code) AS c
FROM kline_bars
WHERE period IN ('day','101') AND adjusted = 1
  AND substr(trade_date, 1, 10) >= ?
  AND substr(trade_date, 1, 10) <= ?
  AND substr(trade_date, 1, 10) >= '1990-01-01'
GROUP BY 1`, start, end).Scan(&rows).Error
	if err != nil || len(rows) == 0 {
		return nil
	}
	var peak int64
	for _, r := range rows {
		if r.C > peak {
			peak = r.C
		}
	}
	need := int64(minDistinct)
	if floor := peak * 9 / 10; floor > need {
		need = floor
	}
	dates := make([]string, 0, len(rows))
	for _, r := range rows {
		if r.TradeDate == "" || r.C < need {
			continue
		}
		dates = append(dates, r.TradeDate)
	}
	sort.Sort(sort.Reverse(sort.StringSlice(dates)))
	if len(dates) > limit {
		dates = dates[:limit]
	}
	return dates
}

// PurgeInvalidTradeDates 删掉无法当作交易日的存量行。
// mootdx 曾写入 time.Time 零值，落成 0001-01-01，MIN(trade_date) 就被它拉到公元元年。
func (s *KLineStore) PurgeInvalidTradeDates(ctx context.Context) (int64, error) {
	cutoff := timeutil.DateStr(time.Now().AddDate(0, 0, 1))
	res := db.Dao.WithContext(ctx).Exec(
		`DELETE FROM kline_bars WHERE trade_date < ? OR trade_date > ?`,
		"1990-01-01", cutoff)
	return res.RowsAffected, res.Error
}

func fallbackLastWeekday() string {
	t := time.Now()
	for i := 0; i < 10; i++ {
		d := timeutil.DateStr(t.AddDate(0, 0, -i))
		wd := t.AddDate(0, 0, -i).Weekday()
		if wd != time.Saturday && wd != time.Sunday {
			return d
		}
	}
	return timeutil.TodayStr()
}

// UpsertKLines inserts or updates bars in batches with deduplication.
func (s *KLineStore) UpsertKLines(ctx context.Context, bars []models.KLineBar) error {
	if len(bars) == 0 {
		return nil
	}

	const defaultBatchSize = 1000
	batchSize := defaultBatchSize

	bars = sanitizeBars(bars)
	if len(bars) == 0 {
		return nil
	}
	bars = deduplicateBars(bars)

	for i := 0; i < len(bars); i += batchSize {
		end := i + batchSize
		if end > len(bars) {
			end = len(bars)
		}
		batch := bars[i:end]
		if err := db.Dao.WithContext(ctx).Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "stock_code"}, {Name: "period"}, {Name: "trade_date"}, {Name: "adjusted"}},
			UpdateAll: true,
		}).Create(&batch).Error; err != nil {
			return fmt.Errorf("upsert klines batch %d-%d: %w", i, end, err)
		}
	}
	return nil
}

// deduplicateBars removes duplicate bars based on stock_code, period, trade_date, adjusted.
func deduplicateBars(bars []models.KLineBar) []models.KLineBar {
	seen := make(map[string]struct{}, len(bars))
	deduped := make([]models.KLineBar, 0, len(bars))

	for _, bar := range bars {
		key := fmt.Sprintf("%s|%s|%s|%t", bar.StockCode, bar.Period, bar.TradeDate, bar.Adjusted)
		if _, ok := seen[key]; !ok {
			seen[key] = struct{}{}
			deduped = append(deduped, bar)
		}
	}
	return deduped
}

// sanitizeBars 丢弃脏数据 K 线：trade_date 无法解析或晚于明天。
// 背景：mootdx 对指数（sh000001/sz399006）的日线记录解码错误，产生 2037~2099 年
// 的未来日期行（价格同样错误，如 close=-3.39），污染 MAX(trade_date) 派生逻辑——
// khunter resolveTradeDate 曾因此把交易日解析成 2099 年，导致全策略「无当日数据」零产出。
func sanitizeBars(bars []models.KLineBar) []models.KLineBar {
	cutoff := timeutil.DateStr(time.Now().AddDate(0, 0, 1))
	out := make([]models.KLineBar, 0, len(bars))
	var firstBad models.KLineBar
	dropped := 0
	for _, b := range bars {
		d := b.TradeDate
		if len(d) > len(timeutil.DateLayout) {
			d = d[:len(timeutil.DateLayout)] // 容忍 "2006-01-02 15:04:05" 截断为日期
		}
		t, err := timeutil.ParseDate(d)
		if err != nil || timeutil.DateStr(t) > cutoff || timeutil.DateStr(t) < "1990-01-01" {
			if dropped == 0 {
				firstBad = b
			}
			dropped++
			continue
		}
		out = append(out, b)
	}
	if dropped > 0 {
		logger.SugaredLogger.Warnf("kline sanitize: 丢弃 %d 条脏数据（日期无法解析或晚于 %s），首条: %s %s %s source=%s close=%v",
			dropped, cutoff, firstBad.StockCode, firstBad.Period, firstBad.TradeDate, firstBad.Source, firstBad.Close)
	}
	return out
}

// FindMissingDateRanges computes missing date intervals given [start, end] and existing bars.
// Takes T+1 trading calendar into account by checking weekends and holidays.
func (s *KLineStore) FindMissingDateRanges(ctx context.Context, stockCode, period, startDate, endDate string, adjusted bool) ([]DateRange, error) {
	bars, err := s.QueryKLines(ctx, stockCode, period, startDate, endDate, adjusted)
	if err != nil {
		return nil, fmt.Errorf("query existing bars: %w", err)
	}

	existing := make(map[string]struct{}, len(bars))
	for _, b := range bars {
		existing[b.TradeDate] = struct{}{}
	}

	startT, err := timeutil.ParseDate(startDate)
	if err != nil {
		return nil, fmt.Errorf("parse start date: %w", err)
	}
	endT, err := timeutil.ParseDate(endDate)
	if err != nil {
		return nil, fmt.Errorf("parse end date: %w", err)
	}

	// Bulk-load holiday flags for the range first: one batched HTTP request
	// per 50 dates instead of one request per trading day (N+1 avoidance).
	var rangeDates []time.Time
	for d := startT; !d.After(endT); d = d.AddDate(0, 0, 1) {
		if d.Weekday() == time.Saturday || d.Weekday() == time.Sunday {
			continue
		}
		rangeDates = append(rangeDates, d)
	}
	prefetchHolidays(rangeDates)

	var missing []DateRange
	var rangeStart *time.Time

	for d := startT; !d.After(endT); d = d.AddDate(0, 0, 1) {
		dateStr := d.Format("2006-01-02")

		// Skip non-trading days (weekends)
		if d.Weekday() == time.Saturday || d.Weekday() == time.Sunday {
			continue
		}

		// Skip holidays (check if it's a trading day)
		if isHoliday(d) {
			continue
		}

		_, exists := existing[dateStr]
		if !exists {
			if rangeStart == nil {
				ts := d
				rangeStart = &ts
			}
		} else if rangeStart != nil {
			prev := d.AddDate(0, 0, -1)
			missing = append(missing, DateRange{
				Start: rangeStart.Format("2006-01-02"),
				End:   prev.Format("2006-01-02"),
			})
			rangeStart = nil
		}
	}

	if rangeStart != nil {
		missing = append(missing, DateRange{
			Start: rangeStart.Format("2006-01-02"),
			End:   endT.Format("2006-01-02"),
		})
	}

	return missing, nil
}

// holidayCache caches holiday lookups per date ("2006-01-02" → bool) for the
// process lifetime so repeated range scans don't re-query the holiday API.
var holidayCache sync.Map

// prefetchHolidays bulk-loads holiday flags via the timor.tech batch endpoint
// (50 dates per request). On batch failure the affected dates fall back to
// per-date queries inside isHoliday; only successful determinations are cached.
func prefetchHolidays(dates []time.Time) {
	var need []string
	for _, d := range dates {
		s := d.Format("2006-01-02")
		if _, ok := holidayCache.Load(s); !ok {
			need = append(need, s)
		}
	}
	if len(need) == 0 {
		return
	}

	client := resty.New().SetTimeout(15 * time.Second)
	var result struct {
		Code int `json:"code"`
		Data map[string]struct {
			Holiday bool `json:"holiday"`
		} `json:"data"`
	}

	for len(need) > 0 {
		chunk := need
		if len(chunk) > 50 {
			chunk = chunk[:50]
		}
		need = need[len(chunk):]

		result.Code = -1
		result.Data = nil
		url := "https://timor.tech/api/holiday/batch?d=" + strings.Join(chunk, "|")
		resp, err := client.R().SetResult(&result).Get(url)
		if err != nil || resp.StatusCode() != 200 || result.Code != 0 || result.Data == nil {
			continue // per-date fallback inside isHoliday handles these
		}
		for dateStr, info := range result.Data {
			holidayCache.Store(dateStr, info.Holiday)
		}
	}
}

// isHoliday checks if a given date is a holiday using the holiday tool API.
// 读取顺序：内存缓存 → holiday_calendar 表（年表按年落库，重启不打限流接口）→ 单日接口（结果落库）。
func isHoliday(date time.Time) bool {
	dateStr := date.Format("2006-01-02")

	if v, ok := holidayCache.Load(dateStr); ok {
		return v.(bool)
	}

	// 读库：节假日年表已按年落库（data/holiday_cache 同一张表），逐日判断不再请求外部 API
	if db.Dao != nil {
		var row models.HolidayCalendar
		err := db.Dao.Where("date = ?", dateStr).First(&row).Error
		if err == nil {
			holidayCache.Store(dateStr, row.IsHoliday)
			return row.IsHoliday
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			logger.SugaredLogger.Warnf("节假日日历读取失败 %s: %v", dateStr, err)
		}
	}

	apiURL := fmt.Sprintf("https://timor.tech/api/holiday/info/%s", dateStr)
	var result struct {
		Code    int `json:"code"`
		Holiday struct {
			Holiday bool `json:"holiday"`
		} `json:"holiday"`
	}

	resp, err := resty.New().SetTimeout(10 * time.Second).R().
		SetResult(&result).
		Get(apiURL)

	if err != nil || resp.StatusCode() != 200 || result.Code != 0 {
		return false
	}

	holidayCache.Store(dateStr, result.Holiday.Holiday)
	// 单日结果落库，累积补齐年表未覆盖的日期（幂等）
	if db.Dao != nil {
		row := models.HolidayCalendar{Date: dateStr, IsHoliday: result.Holiday.Holiday}
		if err := db.Dao.Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "date"}},
			DoUpdates: clause.AssignmentColumns([]string{"is_holiday"}),
		}).Create(&row).Error; err != nil {
			logger.SugaredLogger.Warnf("节假日日历落库失败 %s: %v", dateStr, err)
		}
	}
	return result.Holiday.Holiday
}

// NormalizeKLineVolume 按数据源把原始成交量归一为股，并返回内部单位标记。
// 唯一映射来源：东财日线接口成交量单位为手（×100 换算），mootdx_kline /
// freestockdb / seed 历史数据已是股；其余来源单位未确认，数值不变、保持 unknown，
// 禁止根据价格或成交额反推单位。
// fallback.ConvertKLineData（数据源转换边界）与 khunter.NormalizeVolume（闸门口径）
// 均以此为准，确保同一条数据只换算一次。
func NormalizeKLineVolume(source string, raw int64) (int64, string) {
	switch source {
	case "eastmoney_kline", "tushare_kline":
		return raw * 100, "share"
	case "tencent_kline":
		return raw * 100, "share"
	case "mootdx_kline", "freestockdb", "seed":
		return raw, "share"
	default:
		return raw, "unknown"
	}
}

// BarsFromKLineData converts datasource.KLineData to []models.KLineBar.
func BarsFromKLineData(code, period, source string, adjusted bool, data *KLineData) []models.KLineBar {
	if data == nil {
		return nil
	}
	bars := make([]models.KLineBar, 0, len(data.Bars))
	for _, b := range data.Bars {
		// 丢弃解析失败的垃圾日期（零值/越界年份），防止污染本地历史库
		if b.Time.Year() < 1990 || b.Time.Year() > 2100 {
			continue
		}
		// 已声明单位的（数据源边界换算过）直接透传；未声明的按来源映射补齐，
		// 保证同一来源不会被换算两次。
		vol, volUnit := b.Volume, b.VolumeUnit
		if volUnit == "" {
			vol, volUnit = NormalizeKLineVolume(source, b.Volume)
		}
		bars = append(bars, models.KLineBar{
			StockCode:  code,
			Period:     period,
			TradeDate:  b.Time.Format("2006-01-02"),
			Adjusted:   adjusted,
			Open:       b.Open,
			High:       b.High,
			Low:        b.Low,
			Close:      b.Close,
			PrevClose:  b.PrevClose, // 透传数据源提供的 PrevClose
			Volume:     vol,
			VolumeUnit: volUnit,
			Amount:     b.Amount,
			AmountUnit: b.AmountUnit, // 仅数据源明确提供人民币成交额时为 CNY，否则留空
			Source:     source,
		})
	}
	sort.Slice(bars, func(i, j int) bool { return bars[i].TradeDate < bars[j].TradeDate })

	// 对未填充 PrevClose 的 bar 按序列填充（后一条的 PrevClose = 前一条的 Close）
	for i := 1; i < len(bars); i++ {
		if bars[i].PrevClose == 0 && bars[i-1].Close > 0 {
			bars[i].PrevClose = bars[i-1].Close
		}
	}

	return bars
}
