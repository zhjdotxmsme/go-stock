package data

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"go-stock/backend/data/datasource"
)

func TestTushareTableToKLineBars_AnchorAndSort(t *testing.T) {
	tbl := &TushareTable{
		Fields: []string{"trade_date", "open", "high", "low", "close", "vol", "amount"},
		Items: [][]any{
			{"20240315", 10.0, 11.0, 9.0, 10.5, 100.0, 50.0},
			{"20240314", 9.0, 10.0, 8.5, 9.5, 80.0, 40.0},
			{"20240320", 11.0, 12.0, 10.0, 11.0, 120.0, 60.0},
		},
	}
	bars, err := TushareTableToKLineBars(tbl, "tushare_kline", "2024-03-15", 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(bars) != 2 {
		t.Fatalf("expected 2 bars on/before 2024-03-15, got %d", len(bars))
	}
	if bars[0].Time.Format("2006-01-02") != "2024-03-14" || bars[1].Time.Format("2006-01-02") != "2024-03-15" {
		t.Fatalf("unexpected order: %+v", bars)
	}
	vol, unit := datasource.NormalizeKLineVolume("tushare_kline", 100)
	if vol != 10000 || unit != "share" {
		t.Fatalf("volume normalize: %d %s", vol, unit)
	}
}

func TestFetchTushareDailyBars_Mock(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(`{"code":0,"msg":"","data":{"fields":["ts_code","trade_date","open","high","low","close","vol","amount"],"items":[["600519.SH","20240315",1,2,0.5,1.5,10,1]]}}`))
	}))
	defer srv.Close()

	prevTok := SetTushareTokenForTest("test-token")
	defer SetTushareTokenForTest(prevTok)

	prev := SetTushareAPIURLForTest(srv.URL)
	defer SetTushareAPIURLForTest(prev)

	tbl, err := FetchTushareDailyBars("600519.SH", "20240301", "20240320", false)
	if err != nil {
		t.Fatal(err)
	}
	if tbl == nil || len(tbl.Items) != 1 {
		t.Fatalf("unexpected table: %+v", tbl)
	}
}