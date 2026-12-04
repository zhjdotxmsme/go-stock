package datasource

// 数据源健康度与运行时开关。
//
// 健康度：Router 各取数链在每次 provider 调用前后经 providerCall 记录
// 成功/失败/延迟，聚合为按 Name 的健康快照，供数据管理页透出。
// 开关：ProviderDisabled 为 true 的源在取数链里直接跳过（降级到下一源），
// 运行时经 SetDisabledProviders 生效，无需重启；持久化在
// Settings.DisabledDataSources（data.ApplyDataSourceSwitches 载入）。

import (
	"errors"
	"sort"
	"strings"
	"sync"
	"time"
)

// ErrProviderDisabled provider 被用户开关关闭，取数链应跳过该源。
var ErrProviderDisabled = errors.New("provider disabled by user")

// providerCall 在禁用检查内执行 fn 并记录健康度。
// 禁用时返回 ErrProviderDisabled 且不执行 fn；调用方按普通失败继续降级链。
func providerCall(name string, fn func() error) error {
	if ProviderDisabled(name) {
		return ErrProviderDisabled
	}
	start := time.Now()
	err := fn()
	RecordProviderCall(name, err, time.Since(start))
	return err
}

// providerStat 单数据源累计健康统计（内部可变结构，读写锁保护）。
type providerStat struct {
	totalOK     int64
	totalFail   int64
	consecFail  int64
	lastOK      time.Time
	lastFail    time.Time
	lastErr     string
	totalLtency time.Duration
}

var (
	healthMu    sync.Mutex
	healthStats = map[string]*providerStat{}

	disabledMu     sync.RWMutex
	disabledProviders = map[string]struct{}{}
)

// RecordProviderCall 记录一次 provider 调用结果与耗时。
func RecordProviderCall(name string, err error, elapsed time.Duration) {
	healthMu.Lock()
	defer healthMu.Unlock()
	st := healthStats[name]
	if st == nil {
		st = &providerStat{}
		healthStats[name] = st
	}
	if err != nil {
		st.totalFail++
		st.consecFail++
		st.lastFail = time.Now()
		st.lastErr = err.Error()
		st.totalLtency += elapsed
		return
	}
	st.totalOK++
	st.consecFail = 0
	st.lastOK = time.Now()
	st.totalLtency += elapsed
}

// ProviderHealth 单数据源健康快照（对外透出）。
type ProviderHealth struct {
	Name         string `json:"name"`
	TotalOK      int64  `json:"totalOK"`
	TotalFail    int64  `json:"totalFail"`
	ConsecFail   int64  `json:"consecFail"`
	LastOK       string `json:"lastOK"`       // 空=从未成功
	LastFail     string `json:"lastFail"`     // 空=从未失败
	LastErr      string `json:"lastErr"`
	AvgLatencyMs int64  `json:"avgLatencyMs"`
}

// ProviderHealthSnapshot 返回全部已见 provider 的健康统计（按 Name 排序）。
func ProviderHealthSnapshot() []ProviderHealth {
	healthMu.Lock()
	defer healthMu.Unlock()
	out := make([]ProviderHealth, 0, len(healthStats))
	for name, st := range healthStats {
		h := ProviderHealth{Name: name, TotalOK: st.totalOK, TotalFail: st.totalFail, ConsecFail: st.consecFail, LastErr: st.lastErr}
		if !st.lastOK.IsZero() {
			h.LastOK = st.lastOK.Format("01-02 15:04:05")
		}
		if !st.lastFail.IsZero() {
			h.LastFail = st.lastFail.Format("01-02 15:04:05")
		}
		calls := st.totalOK + st.totalFail
		if calls > 0 && st.totalLtency > 0 {
			h.AvgLatencyMs = st.totalLtency.Milliseconds() / calls
		}
		out = append(out, h)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out
}

// SetDisabledProviders 全量覆盖运行时禁用清单。
func SetDisabledProviders(names []string) {
	disabledMu.Lock()
	defer disabledMu.Unlock()
	disabledProviders = make(map[string]struct{}, len(names))
	for _, n := range names {
		n = strings.TrimSpace(n)
		if n != "" {
			disabledProviders[n] = struct{}{}
		}
	}
}

// ProviderDisabled 报告该源是否被开关关闭。
func ProviderDisabled(name string) bool {
	disabledMu.RLock()
	defer disabledMu.RUnlock()
	_, ok := disabledProviders[name]
	return ok
}

// DisabledProviders 返回当前禁用清单（排序）。
func DisabledProviders() []string {
	disabledMu.RLock()
	defer disabledMu.RUnlock()
	out := make([]string, 0, len(disabledProviders))
	for n := range disabledProviders {
		out = append(out, n)
	}
	sort.Strings(out)
	return out
}

// ProviderInfo 数据源目录项：Name 是各 Provider.Name() 的稳定标识。
type ProviderInfo struct {
	Name       string   `json:"name"`
	Label      string   `json:"label"`
	Categories []string `json:"categories"`
}

// ProviderCatalog 全部内置数据源目录（含中文名与职责类别）。
func ProviderCatalog() []ProviderInfo {
	return []ProviderInfo{
		{Name: "mootdx", Label: "东财实时页行情", Categories: []string{"行情"}},
		{Name: "tencent", Label: "腾讯行情", Categories: []string{"行情"}},
		{Name: "yahoo", Label: "Yahoo 行情", Categories: []string{"行情"}},
		{Name: "mootdx_kline", Label: "通达信 K 线", Categories: []string{"K线"}},
		{Name: "tencent_kline", Label: "腾讯 K 线", Categories: []string{"K线"}},
		{Name: "eastmoney_kline", Label: "东财 K 线", Categories: []string{"K线"}},
		{Name: "tushare_kline", Label: "Tushare 日线", Categories: []string{"K线"}},
		{Name: "yahoo_kline", Label: "Yahoo K 线", Categories: []string{"K线"}},
		{Name: "freestockdb", Label: "本地 free-stockdb", Categories: []string{"K线", "行情", "板块"}},
		{Name: "tencent_snapshot", Label: "腾讯快照", Categories: []string{"快照"}},
		{Name: "eastmoney_snapshot", Label: "东财快照", Categories: []string{"快照"}},
		{Name: "eastmoney_fund", Label: "东财 F10 基本面", Categories: []string{"基本面"}},
		{Name: "10jqka", Label: "同花顺财务", Categories: []string{"基本面"}},
		{Name: "yahoo_fundamental", Label: "Yahoo 基本面", Categories: []string{"基本面"}},
		{Name: "eastmoney_sector", Label: "东财板块", Categories: []string{"板块"}},
		{Name: "wallstreetcn", Label: "华尔街见闻", Categories: []string{"新闻"}},
		{Name: "eastmoney_news", Label: "东财 AI 资讯", Categories: []string{"新闻"}},
		{Name: "cailianshe", Label: "财联社（本地库）", Categories: []string{"新闻"}},
	}
}
