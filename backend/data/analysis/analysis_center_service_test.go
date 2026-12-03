package analysis

import (
	"errors"
	"fmt"
	"path/filepath"
	"testing"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"

	"go-stock/backend/data/khunter"
	"go-stock/backend/db"
	"go-stock/backend/models"
)

func setupAnalysisTestDB(t *testing.T) {
	t.Helper()
	old := db.Dao
	d, err := gorm.Open(sqlite.Open(filepath.Join(t.TempDir(), "test.db")), &gorm.Config{})
	if err != nil {
		t.Fatal(err)
	}
	db.Dao = d
	t.Cleanup(func() {
		if sqlDB, err := d.DB(); err == nil {
			_ = sqlDB.Close()
		}
		db.Dao = old
	})
	_ = db.Dao.AutoMigrate(&models.KhunterObservation{}, &models.KhunterKronosPrediction{}, &models.KhunterRunSummary{}, &models.KLineBar{})
}

func TestGetRecommendationsBlendsFactor(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600519", Name: "茅台", SignalDate: "2026-11-20", Status: "观察中",
		Score: 80, DataStatus: "valid",
	}).Error
	_ = db.Dao.Create(&models.KhunterKronosPrediction{
		Code: "sh600519", SignalDate: "2026-11-20", FactorScore: 60, Weight: 0.05,
		ForecastJSON: `{"summary":{"direction":"up"}}`,
	}).Error
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sz000001", Name: "平安", SignalDate: "2026-11-20", Status: "观察中",
		Score: 70, DataStatus: "valid",
	}).Error

	svc := NewAnalysisCenterService()
	rows, err := svc.GetRecommendations("", 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 2 {
		t.Fatalf("应返回 2 行: %+v", rows)
	}
	// 80*(1-0.05)+60*0.05 = 79
	if rows[0].Code != "sh600519" || rows[0].BlendedScore != 79 || !rows[0].HasFactor {
		t.Fatalf("因子混入错误: %+v", rows[0])
	}
	if rows[1].HasFactor || rows[1].BlendedScore != 70 {
		t.Fatalf("无因子应保持原分: %+v", rows[1])
	}
}

func TestGetRecommendationsExposesForecastSummary(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600519", Name: "茅台", SignalDate: "2026-11-20", Status: "观察中",
		Score: 80, DataStatus: "valid",
	}).Error
	_ = db.Dao.Create(&models.KhunterKronosPrediction{
		Code: "sh600519", SignalDate: "2026-11-20", FactorScore: 60, Weight: 0.05,
		ForecastJSON: `{"summary":{"direction":"up","changePct":2.5,"confidence":72}}`,
	}).Error
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sz000001", Name: "平安", SignalDate: "2026-11-20", Status: "观察中",
		Score: 70, DataStatus: "valid",
	}).Error
	_ = db.Dao.Create(&models.KhunterKronosPrediction{
		Code: "sz000001", SignalDate: "2026-11-20", FactorScore: 50, Weight: 0.05,
		DegradedReason: "KRONOS_OFFLINE",
		ForecastJSON:   `{"summary":{"direction":"down","changePct":-4}}`,
	}).Error

	rows, err := NewAnalysisCenterService().GetRecommendations("2026-11-20", 10)
	if err != nil {
		t.Fatal(err)
	}
	by := map[string]RecommendRow{}
	for _, row := range rows {
		by[row.Code] = row
	}
	if !by["sh600519"].HasForecast || by["sh600519"].ForecastDirection != "up" || by["sh600519"].ForecastChangePct != 2.5 {
		t.Fatalf("未降级预测摘要必须透出: %+v", by["sh600519"])
	}
	if by["sz000001"].HasForecast {
		t.Fatalf("降级预测不得显示成有效 AI 结论: %+v", by["sz000001"])
	}
}

func TestGetRecommendationsExcludesDegradedFactor(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600519", Name: "茅台", SignalDate: "2026-11-20", Status: "观察中",
		Score: 80, DataStatus: "valid",
	}).Error
	_ = db.Dao.Create(&models.KhunterKronosPrediction{
		Code: "sh600519", SignalDate: "2026-11-20", FactorScore: 50, Weight: 0.05,
		DegradedReason: "KRONOS_OFFLINE",
	}).Error

	rows, err := NewAnalysisCenterService().GetRecommendations("", 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 1 || rows[0].HasFactor || rows[0].BlendedScore != 80 {
		t.Fatalf("降级因子不得混入排序分: %+v", rows)
	}
	if !rows[0].Degraded || rows[0].DegradedReason == "" {
		t.Fatalf("降级原因必须透出给前端: %+v", rows[0])
	}
}

func TestGetRecommendationsDoesNotDropLowScoreHighFactor(t *testing.T) {
	setupAnalysisTestDB(t)
	for i, score := range []float64{90, 80, 70, 10} {
		code := fmt.Sprintf("sh60000%d", i)
		_ = db.Dao.Create(&models.KhunterObservation{
			Code: code, Name: code, SignalDate: "2026-11-20", Status: "观察中",
			Score: score, DataStatus: "valid",
		}).Error
	}
	_ = db.Dao.Create(&models.KhunterKronosPrediction{
		Code: "sh600003", SignalDate: "2026-11-20", FactorScore: 100, Weight: 1,
	}).Error

	rows, err := NewAnalysisCenterService().GetRecommendations("2026-11-20", 1)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 1 || rows[0].Code != "sh600003" || rows[0].BlendedScore != 100 {
		t.Fatalf("原始分最低但因子分 100、权重 1 时应排第一: %+v", rows)
	}
}

func TestGetRecommendationsEmptyDateReturnsAllBatchesNewestFirst(t *testing.T) {
	setupAnalysisTestDB(t)
	// 旧批次高分、新批次低分：空日期必须按信号日倒序，而不是按分数全局排
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600001", Name: "旧高分", SignalDate: "2026-11-20", Status: "观察中",
		Score: 90, DataStatus: "valid",
	}).Error
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600002", Name: "新低分", SignalDate: "2026-11-21", Status: "观察中",
		Score: 10, DataStatus: "valid",
	}).Error
	// 已拒绝不参与推荐视图
	_ = db.Dao.Create(&models.KhunterObservation{
		Code: "sh600003", Name: "已拒绝", SignalDate: "2026-11-21", Status: "已拒绝",
		Score: 99, DataStatus: "valid",
	}).Error

	rows, err := NewAnalysisCenterService().GetRecommendations("", 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 2 {
		t.Fatalf("空日期应跨批次返回全部非拒绝观察: %+v", rows)
	}
	if rows[0].SignalDate != "2026-11-21" || rows[0].Code != "sh600002" {
		t.Fatalf("新推荐的必须排在前面: %+v", rows[0])
	}
	if rows[1].SignalDate != "2026-11-20" || rows[1].Code != "sh600001" {
		t.Fatalf("旧批次应排在新批次之后: %+v", rows[1])
	}
}

func TestGetForecastReturnsPersistedJSON(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.Create(&models.KhunterKronosPrediction{
		Code: "sh600519", SignalDate: "2026-11-20", FactorScore: 60, Weight: 0.05,
		ForecastJSON: `{"summary":{"direction":"up","changePct":4}}`,
	}).Error
	got, err := NewAnalysisCenterService().GetForecast("sh600519", "2026-11-20")
	if err != nil {
		t.Fatal(err)
	}
	if got == "" {
		t.Fatal("应返回落库的预测明细")
	}
}

func TestGetPipelineDetailPopulatesKlineBars(t *testing.T) {
	setupAnalysisTestDB(t)
	_ = db.Dao.Create(&models.KLineBar{
		StockCode: "sh600519", Period: "day", TradeDate: "2026-11-20", Adjusted: false,
		Open: 1, High: 2, Low: 0.5, Close: 1.5, Volume: 100, VolumeUnit: "share", Amount: 100, AmountUnit: "CNY",
	}).Error

	detail, err := NewAnalysisCenterService().GetPipelineDetail("sh600519", "2026-11-20")
	if err != nil {
		t.Fatal(err)
	}
	if len(detail.KlineBars) != 1 {
		t.Fatalf("klineBars 必须返回信号日及之前的本地日K: %+v", detail.KlineBars)
	}
	bar := detail.KlineBars[0]
	if bar.Date != "2026-11-20" || bar.Open != 1 || bar.High != 2 || bar.Low != 0.5 || bar.Close != 1.5 || bar.Volume != 100 {
		t.Fatalf("K线转换错误: %+v", bar)
	}
}

func TestGetPredictJobUnknownIDReturnsError(t *testing.T) {
	svc := NewAnalysisCenterService()
	if _, err := svc.GetPredictJob("pj_nope"); !errors.Is(err, khunter.ErrPredictJobNotFound) {
		t.Fatalf("未知任务必须返回 ErrPredictJobNotFound: %v", err)
	}
}

func TestGetRecommendationsReturnsErrorWhenDaoNil(t *testing.T) {
	saved := db.Dao
	db.Dao = nil
	defer func() { db.Dao = saved }()
	if _, err := NewAnalysisCenterService().GetRecommendations("", 10); err == nil {
		t.Fatal("db.Dao 为 nil 时必须返回错误，不得返回空列表")
	}
}

func TestAssemblePipelineStatusPrefersLaunchError(t *testing.T) {
	st, err := assemblePipelineStatus(statusInput{
		LaunchErr:       khunter.ErrPipelineRunning.Error(),
		KhunterRunning:  true,
		LaunchTradeDate: "2026-11-27",
		Summary: &models.KhunterRunSummary{
			TradeDate: "2026-11-30", Status: "success", Message: "运行完成",
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	if st.Running || st.Error == "" || st.Step != "data" {
		t.Fatalf("启动失败必须立刻报错，不能因为别处仍在跑就显示成功: %+v", st)
	}
}

func TestAssemblePipelineStatusSurfacesConfirmSkip(t *testing.T) {
	msg := "运行完成；确认跳过: kline data not ready: 日K同步断点未覆盖 2026-11-30"
	st, err := assemblePipelineStatus(statusInput{
		LaunchTradeDate: "2026-11-30",
		Summary: &models.KhunterRunSummary{
			TradeDate: "2026-11-30", Status: "success", Message: msg,
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	if st.Error != "" || st.Warning != msg || st.Step != "done" {
		t.Fatalf("确认跳过是警告不是失败，原文必须保留: %+v", st)
	}
}

func TestAssemblePipelineStatusUsesLaunchDateNotNewerSummary(t *testing.T) {
	st, err := assemblePipelineStatus(statusInput{
		LaunchTradeDate: "2026-11-23",
		SummaryErr:      gorm.ErrRecordNotFound,
	})
	if err != nil {
		t.Fatal(err)
	}
	if st.Step == "done" || st.Message != "2026-11-23 尚无运行记录" {
		t.Fatalf("没有这次启动的汇总时，不得借用其他交易日的成功记录: %+v", st)
	}
}

func TestLaunchErrorIsWhatStatusReports(t *testing.T) {
	notePipelineStart("2026-11-27")
	notePipelineFinish("2026-11-27", "狩猎场流水线正在运行，请等待当前运行结束")
	t.Cleanup(func() { notePipelineStart(""); notePipelineFinish("", "") })

	date, errText := currentLaunch()
	if date != "2026-11-27" || errText == "" {
		t.Fatalf("启动失败必须留在本次启动记录里: %s %s", date, errText)
	}
}

func TestFactorContributionIsBlendDelta(t *testing.T) {
	// 80*(1-0.05)+60*0.05 = 79，贡献是 -1，不是 60*0.05=3
	if got := factorContribution(80, 60, 0.05, false); got != -1 {
		t.Fatalf("混分贡献应为 -1，得到 %v", got)
	}
	if got := factorContribution(80, 50, 0.05, true); got != 0 {
		t.Fatalf("降级不参与混分，贡献应为 0，得到 %v", got)
	}
}

func TestContributionForDetailSkipsMissingObservation(t *testing.T) {
	if got := contributionForDetail(false, 0, 60, 0.05, false); got != 0 {
		t.Fatalf("缺少观察时贡献必须为 0，得到 %v", got)
	}
	if got := contributionForDetail(true, 80, 60, 0.05, false); got != -1 {
		t.Fatalf("有观察时贡献应为 -1，得到 %v", got)
	}
}

func TestMapPipelineStepMatchesVisibleStages(t *testing.T) {
	if mapPipelineStep("score") != "scan" || mapPipelineStep("observe") != "observe" {
		t.Fatal("score 属于候选筛选，observe 必须单独成步")
	}
	if mapPipelineStep("kronos") != "observe" || mapPipelineStep("confirm") != "confirm" {
		t.Fatal("kronos 旁路停在观察步，确认阶段必须点亮 confirm")
	}
}
