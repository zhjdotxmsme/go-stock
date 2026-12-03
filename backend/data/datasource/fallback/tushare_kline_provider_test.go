package fallback

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"go-stock/backend/data"
	"go-stock/backend/data/datasource"
)

func setupTushareTest(t *testing.T) *TushareKLineProvider {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(`{"code":0,"msg":"","data":{"fields":["ts_code","trade_date","open","high","low","close","vol","amount"],"items":[["600519.SH","20240315",1700,1710,1690,1705,1000,100],["600519.SH","20240314",1690,1700,1680,1695,900,90]]}}`))
	}))
	t.Cleanup(srv.Close)

	prevURL := data.SetTushareAPIURLForTest(srv.URL)
	prevTok := data.SetTushareTokenForTest("test-token")
	t.Cleanup(func() {
		data.SetTushareAPIURLForTest(prevURL)
		data.SetTushareTokenForTest(prevTok)
	})
	return NewTushareKLineProvider()
}

// 守卫：请求方要 qfq（默认语义）而配置只有 daily（不复权）时必须跳过。
func TestTushareKLineProvider_SkipsAdjustedRequest(t *testing.T) {
	p := setupTushareTest(t)
	_, err := p.GetKLineBefore(context.Background(), "sh600519", "day", 10, "2024-03-15")
	if !errors.Is(err, datasource.ErrUnsupported) {
		t.Fatalf("expected ErrUnsupported, got %v", err)
	}
}

// adjusted=false 请求正常取数且锚定语义成立。
func TestTushareKLineProvider_ServesUnadjustedAnchored(t *testing.T) {
	p := setupTushareTest(t)
	k, err := p.GetKLineBefore(datasource.WithAdjustedRequest(context.Background(), false), "sh600519", "day", 10, "2024-03-15")
	if err != nil {
		t.Fatal(err)
	}
	if len(k.Bars) != 2 {
		t.Fatalf("expected 2 bars, got %d", len(k.Bars))
	}
	if last := k.Bars[len(k.Bars)-1].Time.Format("2006-01-02"); last != "2024-03-15" {
		t.Fatalf("anchor broken: last=%s", last)
	}
}
