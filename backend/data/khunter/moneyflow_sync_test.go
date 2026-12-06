package khunter

import (
	"context"
	"testing"

	"go-stock/backend/models"
	"go-stock/backend/util/timeutil"
)

func TestMoneyFlowHistoryStart(t *testing.T) {
	if got := moneyFlowHistoryStart("2026-12-01"); got != "2021-12-01" {
		t.Fatalf("回看起点应为 5 年前，got %s", got)
	}
	if got := dayBeforeDate(t, "2026-03-01"); got != "2026-02-28" {
		t.Fatalf("前一日 got %s", got)
	}
}

func dayBeforeDate(t *testing.T, date string) string {
	t.Helper()
	got, ok := dayBefore(date)
	if !ok {
		t.Fatalf("dayBefore %s 失败", date)
	}
	return got
}

func TestMoneyFlowCaughtUp(t *testing.T) {
	start := moneyFlowHistoryStart("2026-12-01")
	if !moneyFlowCaughtUp("2021-01-04", "2026-12-01", "", "2026-12-01", start) {
		t.Fatal("早于回看起点且尾部对齐，应视为已覆盖")
	}
	if moneyFlowCaughtUp("2026-05-29", "2026-12-01", "", "2026-12-01", start) {
		t.Fatal("只有近 120 日不能算历史已齐")
	}
	if !moneyFlowCaughtUp("2026-05-29", "2026-12-01", "2026-05-29", "2026-12-01", start) {
		t.Fatal("源数据已经探到底且尾部对齐，应停止回补")
	}
	if moneyFlowCaughtUp("2021-01-04", "2026-11-23", "", "2026-12-01", start) {
		t.Fatal("尾部停在几周前必须再补")
	}
	if moneyFlowCaughtUp("", "", "", "2026-12-01", start) {
		t.Fatal("没有记录不能算已覆盖")
	}
}

func TestMoneyFlowSourceExhausted(t *testing.T) {
	oldest, exhausted := moneyFlowSourceExhausted("2026-05-29", []string{"2026-06-01", "2026-11-30"}, 1500)
	if oldest != "2026-05-29" || !exhausted {
		t.Fatalf("没有更早日期应停止，got %s exhausted=%v", oldest, exhausted)
	}
	oldest, exhausted = moneyFlowSourceExhausted("2026-05-29", []string{"2024-01-02"}, 1500)
	if oldest != "2024-01-02" || !exhausted {
		t.Fatalf("只有零星更早记录应视为自然结尾，got %s exhausted=%v", oldest, exhausted)
	}
	capped := make([]string, 120)
	for i := range capped {
		capped[i] = "2025-01-02"
	}
	capped[0] = "2024-08-01"
	oldest, exhausted = moneyFlowSourceExhausted("2026-05-29", capped, 1500)
	if oldest != "2024-08-01" || exhausted {
		t.Fatalf("顶在 120 条上限时要继续翻页，got %s exhausted=%v", oldest, exhausted)
	}
	oldest, exhausted = moneyFlowSourceExhausted("2026-05-29", nil, 1500)
	if !exhausted {
		t.Fatal("空页应停止")
	}
}

func TestMoneyFlowDailyKeepsRatios(t *testing.T) {
	row, ok := moneyFlowDaily("sh600519", models.StockMoneyDataHis{
		Date: "2026-12-01",
		F62:  "100000000", F184: "1.5",
		F66: "60000000", F69: "0.9",
		F72: "40000000", F75: "0.6",
		F78: "-10000000", F81: "-0.2",
		F84: "-20000000", F87: "-0.3",
		F2: "10.5", F3: "1.2",
	})
	if !ok {
		t.Fatal("应落库")
	}
	if row.Code != "sh600519" || row.Date != "2026-12-01" {
		t.Fatalf("代码或日期不对: %+v", row)
	}
	if row.MainNet != 1e8 || row.SuperLgRatio != 0.9 || row.MdRatio != -0.2 || row.Close != 10.5 || row.PctChg != 1.2 {
		t.Fatalf("占比/价格字段丢失: %+v", row)
	}
	if _, ok := moneyFlowDaily("sh600519", models.StockMoneyDataHis{}); ok {
		t.Fatal("空日期不能落库")
	}
}

func TestMoneyFlowCoverageRoundTrip(t *testing.T) {
	setupTestDB(t)
	r := NewRepo()
	rows := []models.KhunterMoneyFlowDaily{
		{Code: "sh600519", Date: "2024-01-02", MainNet: 1, SuperLgRatio: 0.5, Close: 1500, PctChg: 1.1},
		{Code: "sh600519", Date: "2026-12-01", MainNet: 2, MdRatio: -0.4},
		{Code: "sz000001", Date: "2026-11-28", MainNet: 3},
	}
	if err := r.UpsertMoneyFlow(rows); err != nil {
		t.Fatal(err)
	}
	if err := r.SaveMoneyFlowFloor("sz000001", "2026-11-28"); err != nil {
		t.Fatal(err)
	}
	cov, err := r.LoadMoneyFlowCoverage()
	if err != nil {
		t.Fatal(err)
	}
	got := cov["sh600519"]
	if got.oldest != "2024-01-02" || got.newest != "2026-12-01" || got.floor != "" {
		t.Fatalf("茅台覆盖区间不对: %+v", got)
	}
	ping := cov["sz000001"]
	if ping.oldest != "2026-11-28" || ping.newest != "2026-11-28" || ping.floor != "2026-11-28" {
		t.Fatalf("平安覆盖或终点不对: %+v", ping)
	}
	again, err := r.GetMoneyFlowAsOf("sh600519", "2026-12-01", 5)
	if err != nil {
		t.Fatal(err)
	}
	if len(again) != 2 || again[0].SuperLgRatio != 0.5 || again[0].Close != 1500 || again[1].MdRatio != -0.4 {
		t.Fatalf("回读丢失新字段: %+v", again)
	}
}

// cappedFlow 模拟东财把单页卡在 capN 条，并用 end 向前翻。ignoreEnd 时始终返回最近一窗。
type cappedFlow struct {
	floor     string
	capN      int
	ignoreEnd bool
	ends      []string
}

func (f *cappedFlow) FetchStockHistoryMoneyData(code, end string, limit int) ([]models.StockMoneyDataHis, error) {
	f.ends = append(f.ends, end)
	if f.ignoreEnd {
		end = "2026-12-01"
	}
	n := f.capN
	if limit > 0 && limit < n {
		n = limit
	}
	t, err := timeutil.ParseDate(end)
	if err != nil {
		return nil, err
	}
	rows := make([]models.StockMoneyDataHis, 0, n)
	for i := n - 1; i >= 0; i-- {
		d := timeutil.DateStr(t.AddDate(0, 0, -i))
		if d < f.floor {
			continue
		}
		rows = append(rows, models.StockMoneyDataHis{
			Date: d, F62: "10", F69: "0.4", F2: "8", F3: "0.5",
		})
	}
	return rows, nil
}

func TestSyncMoneyFlowPagesPastDefaultWindow(t *testing.T) {
	setupTestDB(t)
	old := moneyFlowGap
	moneyFlowGap = 0
	t.Cleanup(func() { moneyFlowGap = old })

	src := &cappedFlow{floor: "2020-01-01", capN: 120}
	done, left, err := syncMoneyFlow(context.Background(), []string{"sh600519"}, "2026-12-01", 100, src)
	if err != nil {
		t.Fatal(err)
	}
	if done != 1 || left != 0 {
		t.Fatalf("应补齐 1 只，done=%d left=%d pages=%d", done, left, len(src.ends))
	}
	if len(src.ends) < 5 {
		t.Fatalf("120 条上限必须继续翻页，实际 %d 页", len(src.ends))
	}
	cov, err := NewRepo().LoadMoneyFlowCoverage()
	if err != nil {
		t.Fatal(err)
	}
	got := cov["sh600519"]
	if got.newest != "2026-12-01" || got.oldest > "2021-12-01" || got.floor != "" {
		t.Fatalf("5 年窗口未盖住: %+v", got)
	}
	rows, err := NewRepo().GetMoneyFlowAsOf("sh600519", "2022-06-01", 5)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 5 || rows[0].SuperLgRatio != 0.4 || rows[0].Close != 8 {
		t.Fatalf("历史时点应能读到 5 日且字段保留: %+v", rows)
	}
	calls := len(src.ends)
	if _, _, err := syncMoneyFlow(context.Background(), []string{"sh600519"}, "2026-12-01", 100, src); err != nil {
		t.Fatal(err)
	}
	if len(src.ends) != calls {
		t.Fatalf("已覆盖不应再请求，多了 %d 次", len(src.ends)-calls)
	}
}

func TestSyncMoneyFlowEndIgnoredFallsBackToSina(t *testing.T) {
	setupTestDB(t)
	oldGap := moneyFlowGap
	moneyFlowGap = 0
	t.Cleanup(func() { moneyFlowGap = oldGap })
	oldDown := moneyFlowEastmoneyDown.Load()
	moneyFlowEastmoneyDown.Store(false)
	t.Cleanup(func() { moneyFlowEastmoneyDown.Store(oldDown) })
	oldSina := moneyFlowSinaPage
	t.Cleanup(func() { moneyFlowSinaPage = oldSina })

	sinaCalls := 0
	moneyFlowSinaPage = func(code string, page, num int) ([]models.StockMoneyDataHis, error) {
		sinaCalls++
		// 一页不足 500 条 → 新浪自然结尾，floor 应记到新浪最老一天。
		return []models.StockMoneyDataHis{
			{Date: "2024-01-02", F62: "10", F69: "0.4", F2: "8", F3: "0.5"},
			{Date: "2025-06-01", F62: "10", F69: "0.4", F2: "8", F3: "0.5"},
			{Date: "2026-12-01", F62: "10", F69: "0.4", F2: "8", F3: "0.5"},
		}, nil
	}
	// 东财 ignoreEnd + 截断窗口：模拟服务端降级只回最新一段。
	src := &cappedFlow{floor: "2024-06-01", capN: 120, ignoreEnd: true}
	done, left, err := syncMoneyFlow(context.Background(), []string{"sz000001"}, "2026-12-01", 100, src)
	if err != nil {
		t.Fatal(err)
	}
	if len(src.ends) != 2 {
		t.Fatalf("截断应在第 2 次请求后切换新浪，实际 %d %v", len(src.ends), src.ends)
	}
	if sinaCalls == 0 {
		t.Fatal("截断后应走新浪补缺")
	}
	if done != 1 || left != 0 {
		t.Fatalf("新浪兜底后应视为已覆盖，done=%d left=%d", done, left)
	}
	cov, err := NewRepo().LoadMoneyFlowCoverage()
	if err != nil {
		t.Fatal(err)
	}
	got := cov["sz000001"]
	if got.floor != "2024-01-02" || got.oldest != "2024-01-02" || got.newest != "2026-12-01" {
		t.Fatalf("floor 应记到新浪真终点而不是东财残页: %+v", got)
	}
	rows, err := NewRepo().GetMoneyFlowAsOf("sz000001", "2025-06-01", 5)
	if err != nil {
		t.Fatal(err)
	}
	// 升序返回：窗口内应只有新浪补的 2024-01-02 与 2025-06-01（东财 120 日窗在其后）
	if len(rows) != 2 || rows[0].Date != "2024-01-02" || rows[1].Date != "2025-06-01" {
		t.Fatalf("新浪历史行应落库: %+v", rows)
	}
	eastCalls, sinaCallsBefore := len(src.ends), sinaCalls
	if _, _, err := syncMoneyFlow(context.Background(), []string{"sz000001"}, "2026-12-01", 100, src); err != nil {
		t.Fatal(err)
	}
	if len(src.ends) != eastCalls || sinaCalls != sinaCallsBefore {
		t.Fatal("已覆盖不应再请求")
	}
}

func TestMoneyFlowEndIgnored(t *testing.T) {
	if !moneyFlowEndIgnored("2026-08-04", []string{"2026-08-04", "2026-12-01"}) {
		t.Fatal("返回日期不早于 prevOldest 应判为 end 被忽略")
	}
	if moneyFlowEndIgnored("2026-08-04", nil) {
		t.Fatal("空页是自然结尾，不是截断")
	}
	if moneyFlowEndIgnored("2026-08-04", []string{"2024-01-02"}) {
		t.Fatal("正常翻页不应判为截断")
	}
	if moneyFlowEndIgnored("", []string{"2026-12-01"}) {
		t.Fatal("无既有覆盖时无从比较，不应判为截断")
	}
}

func TestScaleMoneyFlowBudget(t *testing.T) {
	if got := scaleMoneyFlowBudget(0, false, 5000); got != moneyFlowBackfillBudget {
		t.Fatalf("东财正常时用涓流预算，got %d", got)
	}
	if got := scaleMoneyFlowBudget(40, false, 5000); got != 40 {
		t.Fatalf("显式预算应保留，got %d", got)
	}
	if got := scaleMoneyFlowBudget(40, true, 5000); got != 5000+moneyFlowBackfillBudget {
		t.Fatalf("东财降级时预算应盖住全市场，got %d", got)
	}
	if got := scaleMoneyFlowBudget(6000, true, 5000); got != 6000 {
		t.Fatalf("显式大预算应保留，got %d", got)
	}
}

func TestInsertMoneyFlowIgnoreKeepsEastmoneyRow(t *testing.T) {
	setupTestDB(t)
	r := NewRepo()
	if err := r.UpsertMoneyFlow([]models.KhunterMoneyFlowDaily{
		{Code: "sh601579", Date: "2026-11-23", MainNet: 183654},
	}); err != nil {
		t.Fatal(err)
	}
	if err := r.InsertMoneyFlowIgnore([]models.KhunterMoneyFlowDaily{
		{Code: "sh601579", Date: "2026-11-23", MainNet: 2.57e7},
		{Code: "sh601579", Date: "2026-11-24", MainNet: 1},
	}); err != nil {
		t.Fatal(err)
	}
	rows, err := r.GetMoneyFlowAsOf("sh601579", "2026-11-24", 5)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 2 || rows[0].MainNet != 183654 || rows[1].MainNet != 1 {
		t.Fatalf("已有东财行不能被新浪覆盖: %+v", rows)
	}
}

func TestGetMoneyFlowBatchAsOfMatchesPerCode(t *testing.T) {
	setupTestDB(t)
	r := NewRepo()
	rows := []models.KhunterMoneyFlowDaily{
		{Code: "sh600519", Date: "2026-11-25", MainNet: 1},
		{Code: "sh600519", Date: "2026-11-26", MainNet: 2},
		{Code: "sh600519", Date: "2026-11-27", MainNet: 3},
		{Code: "sh600519", Date: "2026-11-30", MainNet: 4},
		{Code: "sh600519", Date: "2026-12-01", MainNet: 5},
		{Code: "sh600519", Date: "2026-12-02", MainNet: 6}, // asOf 之后，不得返回
		{Code: "sz000001", Date: "2026-11-30", MainNet: 7},
		{Code: "sz000001", Date: "2026-12-01", MainNet: 8},
	}
	if err := r.UpsertMoneyFlow(rows); err != nil {
		t.Fatal(err)
	}
	batch, err := r.GetMoneyFlowBatchAsOf([]string{"sh600519", "sz000001", "sh600000"}, "2026-12-01", 5)
	if err != nil {
		t.Fatal(err)
	}
	for _, code := range []string{"sh600519", "sz000001"} {
		single, err := r.GetMoneyFlowAsOf(code, "2026-12-01", 5)
		if err != nil {
			t.Fatal(err)
		}
		got := batch[code]
		if len(got) != len(single) {
			t.Fatalf("%s 批量 %d 行 vs 单查 %d 行", code, len(got), len(single))
		}
		for i := range got {
			if got[i].Date != single[i].Date || got[i].MainNet != single[i].MainNet {
				t.Fatalf("%s 第 %d 行不一致: 批量 %+v vs 单查 %+v", code, i, got[i], single[i])
			}
		}
	}
	if len(batch["sh600519"]) != 5 || batch["sh600519"][0].Date != "2026-11-25" {
		t.Fatalf("茅台应取 asOf 前最近 5 天且升序: %+v", batch["sh600519"])
	}
	if len(batch["sz000001"]) != 2 {
		t.Fatalf("平安只有 2 天数据: %+v", batch["sz000001"])
	}
	if _, ok := batch["sh600000"]; ok {
		t.Fatal("无数据的股票不应出现在结果里")
	}
	empty, err := r.GetMoneyFlowBatchAsOf(nil, "2026-12-01", 5)
	if err != nil || len(empty) != 0 {
		t.Fatalf("空代码列表应返回空 map: %v %v", empty, err)
	}
}

func TestOrderMoneyFlowCodesMissingFirst(t *testing.T) {
	cov := map[string]moneyFlowCoverage{
		"sh600000": {oldest: "2026-05-01", newest: "2026-11-28"},
	}
	got := orderMoneyFlowCodes([]string{"sh600000", "sz000001", "sh600000", ""}, cov, map[string]struct{}{})
	if len(got) != 2 || got[0] != "sz000001" || got[1] != "sh600000" {
		t.Fatalf("没记录的应排在前面，got %v", got)
	}
}
