package data

import (
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
	"sync"
	"time"

	"go-stock/backend/data/datasource"
	"go-stock/backend/logger"
)

// tushareRateMu / tushareLastCall 120 积分档约 200 次/分钟，保守 350ms 间隔。
var (
	tushareRateMu        sync.Mutex
	tushareLastCall      time.Time
	tushareAPIURLOverride string
	tushareTokenForTest   string
)

// SetTushareTokenForTest injects token for unit tests (GetSettingConfig reloads from DB each call).
func SetTushareTokenForTest(token string) string {
	prev := tushareTokenForTest
	tushareTokenForTest = token
	return prev
}

func tushareActiveToken() string {
	if strings.TrimSpace(tushareTokenForTest) != "" {
		return strings.TrimSpace(tushareTokenForTest)
	}
	cfg := GetSettingConfigSafe()
	if cfg == nil {
		return ""
	}
	return strings.TrimSpace(cfg.TushareToken)
}

// SetTushareAPIURLForTest overrides api endpoint in tests; returns previous URL.
func SetTushareAPIURLForTest(url string) string {
	prev := tushareAPIURLOverride
	tushareAPIURLOverride = url
	return prev
}

func tushareEndpoint() string {
	if tushareAPIURLOverride != "" {
		return tushareAPIURLOverride
	}
	return tushareApiUrl
}

func tushareThrottle() {
	tushareRateMu.Lock()
	defer tushareRateMu.Unlock()
	// 120 积分档 daily 限频 50 次/分钟（实测 40203 拒绝），1300ms ≈ 46 次/分钟留余量；
	// 全局单节流器，6 worker 并发共享。
	wait := 1300*time.Millisecond - time.Since(tushareLastCall)
	if wait > 0 {
		time.Sleep(wait)
	}
	tushareLastCall = time.Now()
}

// TushareTable is a parsed tushare data block (fields + rows).
type TushareTable struct {
	Fields []string
	Items  [][]any
}

// tushareQueryResponse 独立响应体，避免 TushareStockBasicResponse 嵌入字段导致 data 解析为空。
type tushareQueryResponse struct {
	Code int    `json:"code"`
	Msg  string `json:"msg"`
	Data struct {
		Fields []string `json:"fields"`
		Items  [][]any  `json:"items"`
	} `json:"data"`
}

// QueryTushare calls api.tushare.pro with the configured token.
func QueryTushare(apiName string, params map[string]any, fields string) (*TushareTable, error) {
	token := tushareActiveToken()
	if token == "" {
		return nil, fmt.Errorf("tushare: token not configured")
	}
	tushareThrottle()

	resp, err := ConfiguredHTTPClient().
		SetTimeout(30 * time.Second).
		R().
		SetHeader("content-type", "application/json").
		SetBody(&TushareRequest{
			ApiName: apiName,
			Token:   token,
			Params:  params,
			Fields:  fields,
		}).
		Post(tushareEndpoint())
	if err != nil {
		return nil, fmt.Errorf("tushare %s: %w", apiName, err)
	}
	res := &tushareQueryResponse{}
	if err := json.Unmarshal(resp.Body(), res); err != nil {
		return nil, fmt.Errorf("tushare %s: decode: %w", apiName, err)
	}
	if res.Code != 0 {
		return nil, fmt.Errorf("tushare %s: code=%d msg=%s", apiName, res.Code, res.Msg)
	}
	if len(res.Data.Items) == 0 {
		return &TushareTable{Fields: res.Data.Fields}, nil
	}
	return &TushareTable{Fields: res.Data.Fields, Items: res.Data.Items}, nil
}

// TusharePermissionDenied reports insufficient积分/权限类错误（可降级到 daily 或下一数据源）。
func TusharePermissionDenied(err error) bool {
	if err == nil {
		return false
	}
	s := err.Error()
	return strings.Contains(s, "权限") ||
		strings.Contains(s, "积分") ||
		strings.Contains(s, "没有接口访问权限") ||
		strings.Contains(s, "code=2002")
}

func (t *TushareTable) rowMaps() []map[string]any {
	if t == nil || len(t.Fields) == 0 {
		return nil
	}
	out := make([]map[string]any, 0, len(t.Items))
	for _, item := range t.Items {
		row := make(map[string]any, len(t.Fields))
		for i, f := range t.Fields {
			if i < len(item) {
				row[f] = item[i]
			}
		}
		out = append(out, row)
	}
	return out
}

// FetchTushareDailyBars loads A-share daily bars (pro_bar qfq or daily) between start/end compact dates YYYYMMDD.
func FetchTushareDailyBars(tsCode, startCompact, endCompact string, wantQFQ bool) (*TushareTable, error) {
	fields := "ts_code,trade_date,open,high,low,close,vol,amount"
	if wantQFQ {
		tbl, err := QueryTushare("pro_bar", map[string]any{
			"ts_code":    tsCode,
			"start_date": startCompact,
			"end_date":   endCompact,
			"freq":       "D",
			"fq":         "qfq",
		}, fields)
		if err == nil && tbl != nil && len(tbl.Items) > 0 {
			return tbl, nil
		}
		if err != nil && !TusharePermissionDenied(err) {
			logger.SugaredLogger.Warnf("tushare pro_bar %s: %v", tsCode, err)
		}
	}
	return QueryTushare("daily", map[string]any{
		"ts_code":    tsCode,
		"start_date": startCompact,
		"end_date":   endCompact,
	}, fields)
}

// TushareTableToKLineBars converts a tushare table to ascending bars on or before endAnchor (YYYY-MM-DD).
func TushareTableToKLineBars(tbl *TushareTable, source, endAnchor string, count int) ([]datasource.KLineBar, error) {
	if tbl == nil || len(tbl.Items) == 0 {
		return nil, fmt.Errorf("%w: empty tushare table", datasource.ErrNoBarsBefore)
	}
	rows := tbl.rowMaps()
	bars := make([]datasource.KLineBar, 0, len(rows))
	for _, row := range rows {
		td, err := parseTushareTradeDate(fmt.Sprint(row["trade_date"]))
		if err != nil {
			continue
		}
		dateStr := td.Format("2006-01-02")
		if endAnchor != "" && dateStr > endAnchor {
			continue
		}
		vol := parseTushareInt64(row["vol"])
		vol, volUnit := datasource.NormalizeKLineVolume(source, vol)
		amount := parseTushareFloat(row["amount"]) * 1000
		bars = append(bars, datasource.KLineBar{
			Time:       td,
			Open:       parseTushareFloat(row["open"]),
			High:       parseTushareFloat(row["high"]),
			Low:        parseTushareFloat(row["low"]),
			Close:      parseTushareFloat(row["close"]),
			Volume:     vol,
			VolumeUnit: volUnit,
			Amount:     amount,
			AmountUnit: "CNY",
		})
	}
	if len(bars) == 0 {
		return nil, fmt.Errorf("%w: no bars on or before %s", datasource.ErrNoBarsBefore, endAnchor)
	}
	for i, j := 0, len(bars)-1; i < j; i, j = i+1, j-1 {
		bars[i], bars[j] = bars[j], bars[i]
	}
	if count > 0 && len(bars) > count {
		bars = bars[len(bars)-count:]
	}
	return bars, nil
}

func parseTushareTradeDate(s string) (time.Time, error) {
	s = strings.TrimSpace(s)
	if len(s) == 8 {
		return time.ParseInLocation("20060102", s, time.Local)
	}
	return time.Time{}, fmt.Errorf("invalid trade_date %q", s)
}

func parseTushareFloat(v any) float64 {
	switch n := v.(type) {
	case float64:
		return n
	case float32:
		return float64(n)
	case int:
		return float64(n)
	case int64:
		return float64(n)
	case string:
		f, _ := strconv.ParseFloat(strings.TrimSpace(n), 64)
		return f
	default:
		if v == nil {
			return 0
		}
		f, _ := strconv.ParseFloat(strings.TrimSpace(fmt.Sprint(v)), 64)
		return f
	}
}

func parseTushareInt64(v any) int64 {
	switch n := v.(type) {
	case float64:
		return int64(n)
	case float32:
		return int64(n)
	case int:
		return int64(n)
	case int64:
		return n
	case string:
		i, _ := strconv.ParseInt(strings.TrimSpace(strings.Split(n, ".")[0]), 10, 64)
		return i
	default:
		return 0
	}
}