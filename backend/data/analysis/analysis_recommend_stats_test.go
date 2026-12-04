package analysis

import (
	"testing"

	"go-stock/backend/db"
	"go-stock/backend/models"
)

func TestGetRecommendStatsAggregates(t *testing.T) {
	setupAnalysisTestDB(t)
	seed := []models.KhunterObservation{
		{Code: "sh600519", Name: "茅台", SignalDate: "2026-12-01", Status: "已确认", Score: 90, DataStatus: "valid"},
		{Code: "sz000001", Name: "平安", SignalDate: "2026-12-01", Status: "观察中", Score: 70, DataStatus: "valid"},
		{Code: "sh600000", Name: "浦发", SignalDate: "2026-12-02", Status: "观察中", Score: 60, DataStatus: "valid"},
		{Code: "sh600519", Name: "茅台", SignalDate: "2026-12-02", Status: "已拒绝", Score: 50, DataStatus: "valid"},
		{Code: "sh600036", Name: "招行", SignalDate: "2026-10-01", Status: "已过期", Score: 40, DataStatus: "valid"},
	}
	for i := range seed {
		seed[i].ID = 0
		if err := db.Dao.Create(&seed[i]).Error; err != nil {
			t.Fatal(err)
		}
	}
	_ = db.Dao.Create(&models.KhunterKronosPrediction{Code: "sh600519", SignalDate: "2026-12-01", FactorScore: 80, Weight: 0.1}).Error
	_ = db.Dao.Create(&models.KhunterKronosPrediction{Code: "sz000001", SignalDate: "2026-12-01", FactorScore: 50, Weight: 0.1, DegradedReason: "KRONOS_OFFLINE"}).Error

	st, err := NewAnalysisCenterService().GetRecommendStats()
	if err != nil {
		t.Fatal(err)
	}
	if st.Total != 5 {
		t.Fatalf("总数错误: %+v", st)
	}
	if st.ByStatus["已确认"] != 1 || st.ByStatus["观察中"] != 2 || st.ByStatus["已拒绝"] != 1 || st.ByStatus["已过期"] != 1 {
		t.Fatalf("状态分布错误: %+v", st.ByStatus)
	}
	if st.FactorCount != 2 || st.FactorDegraded != 1 {
		t.Fatalf("因子覆盖统计错误: %+v", st)
	}
	if len(st.Daily) != 2 {
		t.Fatalf("近30天批次应只有 12-01/12-02: %+v", st.Daily)
	}
	if st.Daily[0].SignalDate != "2026-12-02" || st.Daily[0].Total != 2 {
		t.Fatalf("批次应按日期倒序: %+v", st.Daily)
	}
	if len(st.TopCodes) == 0 || st.TopCodes[0].Code != "sh600519" || st.TopCodes[0].Count != 2 {
		t.Fatalf("高频标的错误: %+v", st.TopCodes)
	}
}
