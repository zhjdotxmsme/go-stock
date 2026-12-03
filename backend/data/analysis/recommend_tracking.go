package analysis

// 推荐跟踪：推荐买/卖参考价 vs 后续日线实绩，读时计算，不落新表。
// - 买入参考价 = 观察的 TriggerPrice（信号日最高价 H，T+1~T+3 触及即确认买入）；
// - 卖出参考价 = 观察的 SignalLow（信号日最低价 L，失效价下界）。系统没有止盈
//   目标价，退出由保护价状态机驱动，统一用失效价做对比基准（跌破=止损离场）；
// - 日线取 kline_bars 前复权口径（QueryKLinesPreferAdjusted），与参考价同口径，
//   涨跌幅可直接比；
// - 已确认的观察附带狩猎池里的实际成交价/实际止损价（khunter_hunting，唯一键
//   (code, signal_date)）。

import (
	"context"
	"sort"
	"strings"

	"go-stock/backend/data/datasource"
	"go-stock/backend/db"
	"go-stock/backend/models"
	"go-stock/backend/util/timeutil"
)

// RecommendTrackingDay 推荐后单日对比明细。
type RecommendTrackingDay struct {
	Date    string  `json:"date"`
	Close   float64 `json:"close"`
	PctBuy  float64 `json:"pctBuy"`  // (close/买入参考价-1)*100
	PctSell float64 `json:"pctSell"` // (close/卖出参考价-1)*100
}

// trackingSpan 推荐后全部日线的区间汇总（真实持有全程，不随明细窗口截断）。
type trackingSpan struct {
	Total       int
	LatestDate  string
	LatestClose float64
	MaxHigh     float64
	MinLow      float64
	TouchedBuy  bool
	BrokeSell   bool
	TouchedDate string // 首次盘中触及买入参考价的交易日
	BrokeDate   string // 首次盘中跌破卖出参考价的交易日
}

// RecommendTrackingRow 推荐跟踪行。
type RecommendTrackingRow struct {
	Code       string  `json:"code"`
	Name       string  `json:"name"`
	SignalDate string  `json:"signalDate"`
	Status     string  `json:"status"` // 观察中 / 已确认 / 已过期
	Score      float64 `json:"score"`
	BuyRef     float64 `json:"buyRef"`  // 推荐买入参考价 = TriggerPrice
	SellRef    float64 `json:"sellRef"` // 推荐卖出参考价 = SignalLow（失效价）

	EntryActual float64 `json:"entryActual"` // 已确认实际成交价（无确认=0）
	StopActual  float64 `json:"stopActual"`  // 已确认实际止损价（无确认=0）
	EnterDate   string  `json:"enterDate,omitempty"`

	LatestDate   string  `json:"latestDate,omitempty"`
	LatestClose  float64 `json:"latestClose"`
	LatestPctBuy float64 `json:"latestPctBuy"` // 最新收盘相对买入参考价的涨跌幅 %

	MaxHigh   float64 `json:"maxHigh"`
	MinLow    float64 `json:"minLow"`
	MaxPctBuy float64 `json:"maxPctBuy"` // 期间最高价相对买入参考价 %
	MinPctBuy float64 `json:"minPctBuy"` // 期间最低价相对买入参考价 %

	TouchedBuy     bool   `json:"touchedBuy"` // 期间盘中触及买入参考价
	BrokeSell      bool   `json:"brokeSell"`  // 期间盘中跌破卖出参考价（失效价）
	TouchedBuyDate string `json:"touchedBuyDate,omitempty"`
	BrokeSellDate  string `json:"brokeSellDate,omitempty"`

	TrackedDays int                    `json:"trackedDays"` // 推荐后的实际交易日数
	Days        []RecommendTrackingDay `json:"days"`        // 推荐后前 days 个交易日明细
}

// GetRecommendTracking 推荐跟踪视图：对照推荐后的日线算涨跌幅。
// tradeDate 为空=跨批次全部，按信号日倒序（新推荐的在前面）；
// 指定日期=仅该批次；days 为逐日明细窗口。
func (s *AnalysisCenterService) GetRecommendTracking(tradeDate string, days int) ([]RecommendTrackingRow, error) {
	if db.Dao == nil {
		return nil, errNoDB
	}
	if days <= 0 || days > 60 {
		days = 10
	}
	tradeDate = strings.TrimSpace(tradeDate)
	allDates := tradeDate == ""

	var obs []models.KhunterObservation
	if allDates {
		if err := db.Dao.Order("signal_date DESC, score DESC, code").Limit(maxRecommendRows).
			Find(&obs).Error; err != nil {
			return nil, err
		}
	} else {
		if err := db.Dao.Where("signal_date = ?", tradeDate).
			Order("score DESC, code").Find(&obs).Error; err != nil {
			return nil, err
		}
	}
	if len(obs) == 0 {
		return []RecommendTrackingRow{}, nil
	}

	// 狩猎池按 (code, signal_date) 唯一，直接按批次取，拿到实际成交价/止损价。
	// 读取失败不阻断跟踪主视图，实际价留空。
	var huntings []models.KhunterHunting
	if allDates {
		if err := db.Dao.Find(&huntings).Error; err != nil {
			huntings = nil
		}
	} else {
		if err := db.Dao.Where("signal_date = ?", tradeDate).Find(&huntings).Error; err != nil {
			huntings = nil
		}
	}
	entryByKey := make(map[string]models.KhunterHunting, len(huntings))
	for _, h := range huntings {
		entryByKey[h.Code+"|"+h.SignalDate] = h
	}

	ctx := context.Background()
	today := timeutil.TodayStr()
	store := datasource.NewKLineStore()
	rows := make([]RecommendTrackingRow, 0, len(obs))
	for _, o := range obs {
		row := RecommendTrackingRow{
			Code: o.Code, Name: o.Name, SignalDate: o.SignalDate, Status: o.Status, Score: o.Score,
			BuyRef: o.TriggerPrice, SellRef: o.SignalLow,
		}
		if h, ok := entryByKey[o.Code+"|"+o.SignalDate]; ok {
			row.EntryActual = h.EntryPrice
			row.StopActual = h.InitialStopPrice
			row.EnterDate = h.EnterDate
		}
		dayRows, total, span := recommendTrackingBars(ctx, store, o.Code, o.SignalDate, today, days, row.BuyRef, row.SellRef)
		row.Days = dayRows
		row.TrackedDays = total
		applyTrackingSpan(&row, span)
		rows = append(rows, row)
	}
	sort.SliceStable(rows, func(i, j int) bool {
		if rows[i].SignalDate != rows[j].SignalDate {
			return rows[i].SignalDate > rows[j].SignalDate
		}
		if rows[i].Score != rows[j].Score {
			return rows[i].Score > rows[j].Score
		}
		return rows[i].Code < rows[j].Code
	})
	return rows, nil
}

// recommendTrackingBars 取 signalDate 之后至 today 的前复权日线。
// 明细返回前 days 根；span 基于“全部”日线汇总，真实持有全程不被明细窗口截断。
func recommendTrackingBars(ctx context.Context, store *datasource.KLineStore, code, signalDate, today string, days int, buyRef, sellRef float64) ([]RecommendTrackingDay, int, trackingSpan) {
	var span trackingSpan
	detail := make([]RecommendTrackingDay, 0, days)
	bars, err := store.QueryKLinesPreferAdjusted(ctx, code, "day", signalDate, today)
	if err != nil {
		return detail, 0, span
	}
	for _, b := range bars {
		if b.TradeDate <= signalDate {
			continue
		}
		span.Total++
		span.LatestDate = b.TradeDate
		span.LatestClose = b.Close
		if span.MaxHigh == 0 || b.High > span.MaxHigh {
			span.MaxHigh = b.High
		}
		if span.MinLow == 0 || b.Low < span.MinLow {
			span.MinLow = b.Low
		}
		if buyRef > 0 && b.High >= buyRef && !span.TouchedBuy {
			span.TouchedBuy = true
			span.TouchedDate = b.TradeDate
		}
		if sellRef > 0 && b.Low <= sellRef && !span.BrokeSell {
			span.BrokeSell = true
			span.BrokeDate = b.TradeDate
		}
		if len(detail) < days {
			detail = append(detail, RecommendTrackingDay{
				Date:    b.TradeDate,
				Close:   b.Close,
				PctBuy:  pctVsRef(b.Close, buyRef),
				PctSell: pctVsRef(b.Close, sellRef),
			})
		}
	}
	return detail, span.Total, span
}

// applyTrackingSpan 把全量区间汇总写回跟踪行。
func applyTrackingSpan(row *RecommendTrackingRow, span trackingSpan) {
	row.TrackedDays = span.Total
	row.LatestDate = span.LatestDate
	row.LatestClose = span.LatestClose
	row.LatestPctBuy = pctVsRef(span.LatestClose, row.BuyRef)
	row.MaxHigh = span.MaxHigh
	row.MinLow = span.MinLow
	row.MaxPctBuy = pctVsRef(span.MaxHigh, row.BuyRef)
	row.MinPctBuy = pctVsRef(span.MinLow, row.BuyRef)
	row.TouchedBuy = span.TouchedBuy
	row.BrokeSell = span.BrokeSell
	row.TouchedBuyDate = span.TouchedDate
	row.BrokeSellDate = span.BrokeDate
}

// pctVsRef 相对参考价的涨跌幅（%），参考价无效时返回 0。
func pctVsRef(v, ref float64) float64 {
	if ref <= 0 || v <= 0 {
		return 0
	}
	return round2((v/ref - 1) * 100)
}
