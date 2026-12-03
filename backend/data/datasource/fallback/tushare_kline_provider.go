package fallback

import (
	"context"
	"fmt"
	"strings"
	"time"

	"go-stock/backend/data"
	"go-stock/backend/data/datasource"
	"go-stock/backend/logger"
	"go-stock/backend/stockcode"
	"go-stock/backend/util/timeutil"
)

// TushareKLineProvider serves A-share daily K-lines via Tushare (daily / pro_bar).
// Implements EndAnchoredKLineProvider for history sync.
type TushareKLineProvider struct{}

func NewTushareKLineProvider() *TushareKLineProvider { return &TushareKLineProvider{} }

func (p *TushareKLineProvider) Name() string { return "tushare_kline" }

// Priority 6: after local freestockdb/mootdx(5), before tencent(10)/eastmoney(20).
func (p *TushareKLineProvider) Priority() int { return 6 }

func (p *TushareKLineProvider) Available(_ context.Context) bool {
	cfg := data.GetSettingConfigSafe()
	return cfg != nil && strings.TrimSpace(cfg.TushareToken) != ""
}

func (p *TushareKLineProvider) tushareWantQFQ() bool {
	cfg := data.GetSettingConfigSafe()
	if cfg == nil {
		return false
	}
	return cfg.TushareHistoryAdjusted
}

func (p *TushareKLineProvider) GetKLine(ctx context.Context, code, period string, count int) (*datasource.KLineData, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	// 120 积分只有 daily（不复权）：请求方要 qfq 时必须跳过，否则未复权值会被当 qfq 落库。
	if datasource.RequestsAdjusted(ctx) && !p.tushareWantQFQ() {
		return nil, fmt.Errorf("%w: tushare daily is unadjusted; set tushareHistoryAdjusted (pro_bar) to serve adjusted requests", datasource.ErrUnsupported)
	}
	canonical := datasource.CanonicalKLinePeriod(period)
	if canonical != "day" {
		return nil, fmt.Errorf("%w: tushare_kline only supports day", datasource.ErrUnsupported)
	}
	end := timeutil.TodayStr()
	endT, err := timeutil.ParseDate(end)
	if err != nil {
		return nil, err
	}
	startT := endT.AddDate(0, 0, -(count*3/2 + 30))
	return p.fetchRange(ctx, code, canonical, startT, endT, count, end)
}

func (p *TushareKLineProvider) GetKLineBefore(ctx context.Context, code, period string, count int, endDate string) (*datasource.KLineData, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	if datasource.RequestsAdjusted(ctx) && !p.tushareWantQFQ() {
		return nil, fmt.Errorf("%w: tushare daily is unadjusted; set tushareHistoryAdjusted (pro_bar) to serve adjusted requests", datasource.ErrUnsupported)
	}
	canonical := datasource.CanonicalKLinePeriod(period)
	if canonical != "day" {
		return nil, fmt.Errorf("%w: tushare_kline only supports day", datasource.ErrUnsupported)
	}
	endT, err := timeutil.ParseDate(endDate)
	if err != nil {
		return nil, fmt.Errorf("tushare_kline: invalid endDate %q: %w", endDate, err)
	}
	startT := endT.AddDate(0, 0, -(count*3/2 + 30))
	return p.fetchRange(ctx, code, canonical, startT, endT, count, endDate)
}

func (p *TushareKLineProvider) fetchRange(ctx context.Context, code, period string, startT, endT time.Time, count int, endAnchor string) (*datasource.KLineData, error) {
	if !isAShareCode(code) {
		return nil, fmt.Errorf("%w: tushare_kline only covers A-shares, skipping %s", datasource.ErrUnsupported, code)
	}
	tsCode := stockcode.ToTushare(code)
	if tsCode == "" || !strings.Contains(tsCode, ".") {
		return nil, fmt.Errorf("tushare_kline: cannot map %s to ts_code", code)
	}

	startCompact := strings.ReplaceAll(timeutil.DateStr(startT), "-", "")
	endCompact := strings.ReplaceAll(timeutil.DateStr(endT), "-", "")

	tbl, err := data.FetchTushareDailyBars(tsCode, startCompact, endCompact, p.tushareWantQFQ())
	if err != nil {
		return nil, err
	}
	bars, err := data.TushareTableToKLineBars(tbl, p.Name(), endAnchor, count)
	if err != nil {
		return nil, err
	}

	logger.SugaredLogger.Infof("datasource: kline %s from tushare (%d bars, end<=%s)", code, len(bars), endAnchor)
	return &datasource.KLineData{
		Code:   stockcode.Normalize(code),
		Period: period,
		Bars:   bars,
		Source: p.Name(),
	}, nil
}