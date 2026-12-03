package analysis

import (
	"testing"

	"go-stock/backend/db"
	"go-stock/backend/models"
	"go-stock/backend/util/timeutil"
)

// 推荐跟踪：推荐买/卖参考价 vs 推荐后日线。覆盖涨跌幅口径、触及/破位判定、
// 明细窗口截断、无日线（停牌/新批）与已确认实际成交价的透出。
// 日期相对真实“今天”动态生成（today-5 为信号日，today-4..today-2 为后续日线），
// 否则超出查询上界的夹具会被静默裁掉。

func seedTrackingFixtures(t *testing.T) string {
	t.Helper()
	setupAnalysisTestDB(t)
	_ = db.Dao.AutoMigrate(&models.KhunterHunting{})
	today, err := timeutil.ParseDate(timeutil.TodayStr())
	if err != nil {
		t.Fatal(err)
	}
	signal := timeutil.DateStr(today.AddDate(0, 0, -5))
	d1 := timeutil.DateStr(today.AddDate(0, 0, -4))
	d2 := timeutil.DateStr(today.AddDate(0, 0, -3))
	d3 := timeutil.DateStr(today.AddDate(0, 0, -2))

	// sh600000：触发价 10.20 / 失效价 9.80。D1 盘中触及买点（H=10.3≥10.2），
	// 期间最低 9.85 未破失效价；D2 最高 10.8 为期间极值，D3 收盘 10.3。
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600000", Name: "浦发", SignalDate: signal, Status: "观察中",
		Score: 80, DataStatus: "valid", TriggerPrice: 10.20, SignalLow: 9.80,
	}).Error
	for _, c := range []struct {
		date string
		cl   float64
	}{{d1, 10.0}, {d2, 10.5}, {d3, 10.3}} {
		_ = db.Dao.Create(&models.KLineBar{
			StockCode: "sh600000", Period: "day", TradeDate: c.date,
			Adjusted: true, Open: c.cl, High: c.cl + 0.3, Low: c.cl - 0.15, Close: c.cl,
		}).Error
	}

	// sz000001：触发价 11.00 / 失效价 10.00。D1 低点 10.2 未破，D2 低点 9.8 破失效
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sz000001", Name: "平安", SignalDate: signal, Status: "已过期",
		Score: 70, DataStatus: "valid", TriggerPrice: 11.00, SignalLow: 10.00,
	}).Error
	pingBars := []struct {
		date       string
		o, h, l, c float64
	}{
		{d1, 10.4, 10.5, 10.2, 10.3},
		{d2, 10.0, 10.1, 9.8, 9.9},
	}
	for _, b := range pingBars {
		_ = db.Dao.Create(&models.KLineBar{
			StockCode: "sz000001", Period: "day", TradeDate: b.date,
			Adjusted: true, Open: b.o, High: b.h, Low: b.l, Close: b.c,
		}).Error
	}

	// sh600036：已确认，狩猎池带实际成交/止损价，但推荐后无日线（长期停牌）
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600036", Name: "招行", SignalDate: signal, Status: "已确认",
		Score: 60, DataStatus: "valid", TriggerPrice: 30.00, SignalLow: 28.00,
	}).Error
	_ = db.Dao.Create(&models.KhunterHunting{
		Code: "sh600036", Name: "招行", SignalDate: signal, EnterDate: d1,
		EntryPrice: 30.10, InitialStopPrice: 28.50, Status: "持仓中",
	}).Error
	return signal
}

func nextDate(base string, add int) string {
	t, err := timeutil.ParseDate(base)
	if err != nil {
		panic(err) // base 是字面量，解析失败即测试夹具写错
	}
	return timeutil.DateStr(t.AddDate(0, 0, add))
}

func TestGetRecommendTrackingComputesPctAndFlags(t *testing.T) {
	signal := seedTrackingFixtures(t)
	rows, err := NewAnalysisCenterService().GetRecommendTracking(signal, 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 3 {
		t.Fatalf("应返回 3 行: %+v", rows)
	}
	byCode := map[string]RecommendTrackingRow{}
	for _, r := range rows {
		byCode[r.Code] = r
	}
	d1 := nextDate(signal, 1)
	d2 := nextDate(signal, 2)

	pufa := byCode["sh600000"]
	if pufa.BuyRef != 10.20 || pufa.SellRef != 9.80 {
		t.Fatalf("参考价应来自 TriggerPrice/SignalLow: %+v", pufa)
	}
	// 最新收盘 10.30：(10.30/10.20-1)*100 = 0.98
	if pufa.LatestPctBuy != 0.98 {
		t.Fatalf("相对买入价涨跌幅错误: %v", pufa.LatestPctBuy)
	}
	// 期间最高 10.8：(10.8/10.20-1)*100 = 5.88
	if pufa.MaxPctBuy != 5.88 {
		t.Fatalf("期间最高涨幅错误: %v", pufa.MaxPctBuy)
	}
	// D1 高点 10.3 已触及触发价 10.2
	if !pufa.TouchedBuy || pufa.TouchedBuyDate != d1 {
		t.Fatalf("D1 盘中触及买点应置位并记录日期: %+v", pufa)
	}
	// 逐日低点 9.85/10.35/10.15，均高于失效价 9.80
	if pufa.BrokeSell {
		t.Fatalf("未破失效价不应置位: %+v", pufa)
	}
	if len(pufa.Days) != 3 || pufa.Days[1].PctBuy != 2.94 {
		t.Fatalf("逐日明细错误: %+v", pufa.Days)
	}

	ping := byCode["sz000001"]
	// D1 低点 10.2 > 失效价 10.0 不破；D2 低点 9.8 破失效
	if !ping.BrokeSell || ping.BrokeSellDate != d2 {
		t.Fatalf("D2 盘中破失效价应置位并记录日期: %+v", ping)
	}
	if ping.MinPctBuy >= 0 {
		t.Fatalf("期间最低相对买入价应为负: %v", ping.MinPctBuy)
	}

	// 已确认无日线：明细为空但实际成交/止损价必须透出
	cmb := byCode["sh600036"]
	if cmb.TrackedDays != 0 || len(cmb.Days) != 0 {
		t.Fatalf("无日线应为 0 根: %+v", cmb)
	}
	if cmb.EntryActual != 30.10 || cmb.StopActual != 28.50 || cmb.EnterDate != d1 {
		t.Fatalf("已确认实际价未透出: %+v", cmb)
	}
}

func TestGetRecommendTrackingDetailWindowCaps(t *testing.T) {
	signal := seedTrackingFixtures(t)
	// 明细窗口=2：sh600000 有 3 根日线，明细只取前 2 根，但汇总仍是全量
	rows, err := NewAnalysisCenterService().GetRecommendTracking(signal, 2)
	if err != nil {
		t.Fatal(err)
	}
	byCode := map[string]RecommendTrackingRow{}
	for _, r := range rows {
		byCode[r.Code] = r
	}
	pufa := byCode["sh600000"]
	if len(pufa.Days) != 2 {
		t.Fatalf("明细应截断到窗口 2: %+v", pufa.Days)
	}
	if pufa.TrackedDays != 3 || pufa.LatestClose != 10.3 {
		t.Fatalf("汇总不应被明细窗口截断: %+v", pufa)
	}
}

func TestGetRecommendTrackingEmptyDateReturnsAllBatchesNewestFirst(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.AutoMigrate(&models.KhunterHunting{})
	// 同一代码出现在两个批次：狩猎池实际价必须按 (code, signal_date) 匹配，不互相串
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600000", Name: "浦发", SignalDate: "2026-11-20", Status: "已确认",
		Score: 80, DataStatus: "valid", TriggerPrice: 10.00, SignalLow: 9.00,
	}).Error
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600000", Name: "浦发", SignalDate: "2026-11-21", Status: "观察中",
		Score: 70, DataStatus: "valid", TriggerPrice: 11.00, SignalLow: 10.00,
	}).Error
	_ = db.Dao.Create(&models.KhunterHunting{
		Code: "sh600000", Name: "浦发", SignalDate: "2026-11-20", EnterDate: "2026-11-21",
		EntryPrice: 10.10, InitialStopPrice: 9.50,
	}).Error
	_ = db.Dao.Create(&models.KhunterHunting{
		Code: "sh600000", Name: "浦发", SignalDate: "2026-11-21", EnterDate: "2026-11-22",
		EntryPrice: 11.10, InitialStopPrice: 10.50,
	}).Error

	rows, err := NewAnalysisCenterService().GetRecommendTracking("", 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 2 {
		t.Fatalf("空日期应返回全部批次: %+v", rows)
	}
	if rows[0].SignalDate != "2026-11-21" || rows[0].EntryActual != 11.10 {
		t.Fatalf("新批次在前且实际价按批次匹配: %+v", rows[0])
	}
	if rows[1].SignalDate != "2026-11-20" || rows[1].EntryActual != 10.10 {
		t.Fatalf("旧批次实际价不应被同代码新批次覆盖: %+v", rows[1])
	}
}

func TestGetRecommendTrackingEmptyBatch(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.AutoMigrate(&models.KhunterHunting{})
	rows, err := NewAnalysisCenterService().GetRecommendTracking("", 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 0 {
		t.Fatalf("无观察应返回空列表: %+v", rows)
	}
}

func TestGetRecommendTrackingNoDB(t *testing.T) {
	old := db.Dao
	db.Dao = nil
	t.Cleanup(func() { db.Dao = old })
	if _, err := NewAnalysisCenterService().GetRecommendTracking("", 10); err == nil {
		t.Fatal("无数据库应返回错误")
	}
}
