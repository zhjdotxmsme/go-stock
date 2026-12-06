package khunter

import (
	"context"
	"sync"
	"sync/atomic"
	"time"

	"github.com/duke-git/lancet/v2/convertor"

	"go-stock/backend/data"
	"go-stock/backend/logger"
	"go-stock/backend/models"
	"go-stock/backend/util/timeutil"
)

const (
	// moneyFlowHistoryYears 每只股票至少保留的资金流历史。评分只用近 5 日，
	// 但研究按历史时点回读，窗口必须盖住回看起点，不能只留东财默认的约 120 日。
	moneyFlowHistoryYears = 5
	// moneyFlowPageLimit 单次请求条数。lmt=0 时东财只给约 120 根；显式条数再配合
	// end 向更早日期翻页。1500 根约覆盖 6 年，多数股票一页就过回看起点。
	moneyFlowPageLimit = 1500
	// moneyFlowMaxPages 单股翻页上限，防止 end 被忽略时死循环。
	moneyFlowMaxPages = 20
	// moneyFlowInterval 东财资金流接口限流间隔。
	moneyFlowInterval = 200 * time.Millisecond
	// moneyFlowBackfillBudget 每轮流水线在候选补齐之后，再花多少次请求补全市场历史。
	// 已覆盖的股票不占预算；未完成的下次接着翻页。
	moneyFlowBackfillBudget = 40
	// moneyFlowWorkers 并发回补 worker 数。新浪限流比东财宽松，4 并发实测不触发 429。
	moneyFlowWorkers = 4
)

// moneyFlowGap 两次请求之间的等待。测试里可以改成 0。
var moneyFlowGap = moneyFlowInterval

// moneyFlowSinaPage 新浪资金流单页拉取，测试里可以替换。
var moneyFlowSinaPage = data.FetchSinaMoneyFlow

// moneyFlowEastmoneyDown 本进程里东财资金流已经连不上。后面的股票直接走新浪，
// 避免每只股票都先空等一轮 EOF。
var moneyFlowEastmoneyDown atomic.Bool

// moneyFlowAPI 日资金流拉取。*data.StockDataApi 满足该接口。
type moneyFlowAPI interface {
	FetchStockHistoryMoneyData(stockCode, end string, limit int) ([]models.StockMoneyDataHis, error)
}

// SyncMoneyFlow 把 codes 的日资金流补到 through（含）且早于回看起点。
// 已覆盖的不请求。返回补齐后已覆盖的股票数。
func SyncMoneyFlow(ctx context.Context, codes []string, through string) (int, error) {
	budget := len(codes)*moneyFlowMaxPages + 1
	done, _, err := syncMoneyFlow(ctx, codes, through, budget, nil)
	return done, err
}

// BackfillMoneyFlow 在请求预算内补全市场资金流历史。优先没有记录的股票，再补只有近窗的。
// 返回本轮新补齐的股票数、结束后仍未覆盖的股票数。
func BackfillMoneyFlow(ctx context.Context, codes []string, through string, budget int) (int, int, error) {
	budget = scaleMoneyFlowBudget(budget, moneyFlowEastmoneyDown.Load(), len(codes))
	return syncMoneyFlow(ctx, codes, through, budget, nil)
}

// scaleMoneyFlowBudget 东财降级（EOF 或历史截断）后尾部刷新改走新浪，
// 每只股票一次请求；预算按全市场给足。已覆盖的股票不打接口，预算花不完。
// 东财正常时维持原有的涓流预算，避免每晚全市场打东财触发限流。
func scaleMoneyFlowBudget(budget int, eastDown bool, codeCount int) int {
	if budget <= 0 {
		budget = moneyFlowBackfillBudget
	}
	if eastDown && budget < codeCount {
		budget = codeCount + moneyFlowBackfillBudget
	}
	return budget
}

func syncMoneyFlow(ctx context.Context, codes []string, through string, budget int, api moneyFlowAPI) (int, int, error) {
	through = normalizeMoneyFlowDate(through)
	if through == "" {
		through = timeutil.DateStr(time.Now())
	}
	start := moneyFlowHistoryStart(through)
	repo := NewRepo()
	cov, err := repo.LoadMoneyFlowCoverage()
	if err != nil {
		return 0, 0, err
	}
	if api == nil {
		api = data.NewStockDataApi()
	}
	seen := make(map[string]struct{}, len(codes))
	ordered := orderMoneyFlowCodes(codes, cov, seen)

	// 过滤出需要回补的股票
	todo := make([]string, 0, len(ordered))
	for _, code := range ordered {
		c := cov[code]
		if !moneyFlowCaughtUp(c.oldest, c.newest, c.floor, through, start) {
			todo = append(todo, code)
		}
	}
	if len(todo) == 0 {
		return len(ordered), 0, nil
	}

	// 并发 worker 池：每 worker 独立翻页，共享预算计数器
	var requests atomic.Int64
	var mu sync.Mutex
	var syncErr error
	sem := make(chan struct{}, moneyFlowWorkers)
	var wg sync.WaitGroup

	for _, code := range todo {
		if ctx.Err() != nil {
			syncErr = ctx.Err()
			break
		}
		if int(requests.Load()) >= budget {
			break
		}
		// 在启动 goroutine 前取出覆盖快照，避免 worker 间读写竞争
		c := cov[code]
		wg.Add(1)
		sem <- struct{}{}
		go func(code string, c moneyFlowCoverage) {
			defer wg.Done()
			defer func() { <-sem }()
			remaining := budget - int(requests.Load())
			if remaining <= 0 {
				return
			}
			next, used, err := syncMoneyFlowCode(ctx, api, repo, code, through, start, c, remaining, int(requests.Load()))
			requests.Add(int64(used))
			mu.Lock()
			cov[code] = next
			mu.Unlock()
			if err != nil {
				logger.SugaredLogger.Warnf("khunter 资金流同步失败 %s: %v", code, err)
				if ctx.Err() != nil {
					mu.Lock()
					syncErr = ctx.Err()
					mu.Unlock()
				}
				return
			}
			if used > 0 {
				logger.SugaredLogger.Infof("khunter 资金流 %s 拉取 %d 页，覆盖 %s ~ %s",
					code, used, next.oldest, next.newest)
			}
		}(code, c)
	}
	wg.Wait()

	left := moneyFlowRemaining(ordered, cov, through, start)
	return len(ordered) - left, left, syncErr
}

func orderMoneyFlowCodes(codes []string, cov map[string]moneyFlowCoverage, seen map[string]struct{}) []string {
	missing := make([]string, 0, len(codes))
	partial := make([]string, 0, len(codes))
	for _, code := range codes {
		if code == "" {
			continue
		}
		if _, ok := seen[code]; ok {
			continue
		}
		seen[code] = struct{}{}
		if cov[code].newest == "" {
			missing = append(missing, code)
			continue
		}
		partial = append(partial, code)
	}
	return append(missing, partial...)
}

func moneyFlowRemaining(codes []string, cov map[string]moneyFlowCoverage, through, start string) int {
	n := 0
	for _, code := range codes {
		c := cov[code]
		if !moneyFlowCaughtUp(c.oldest, c.newest, c.floor, through, start) {
			n++
		}
	}
	return n
}

// syncMoneyFlowCode 先补尾部（评分要用最近交易日），再按 end 向回看起点翻页。
// 返回更新后的覆盖、实际请求次数。预算用尽时不记 floor，下次继续。
func syncMoneyFlowCode(ctx context.Context, api moneyFlowAPI, repo *Repo, code, through, historyStart string, cov moneyFlowCoverage, budget, priorRequests int) (moneyFlowCoverage, int, error) {
	if moneyFlowEastmoneyDown.Load() {
		return syncSinaMoneyFlow(ctx, repo, code, through, historyStart, cov, budget, priorRequests)
	}
	used := 0
	fetch := func(end string) ([]models.StockMoneyDataHis, error) {
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		default:
		}
		// 同一轮里的上一次请求（含上一只股票）之后再等，避免连打限流接口。
		if used > 0 || priorRequests > 0 {
			time.Sleep(moneyFlowGap)
		}
		used++
		return api.FetchStockHistoryMoneyData(code, end, moneyFlowPageLimit)
	}
	if cov.newest < through {
		if budget <= 0 {
			return cov, 0, nil
		}
		rows, err := fetch(through)
		if err != nil {
			moneyFlowEastmoneyDown.Store(true)
			logger.SugaredLogger.Warnf("khunter 东财资金流失败 %s，改新浪补缺: %v", code, err)
			return syncSinaMoneyFlow(ctx, repo, code, through, historyStart, cov, budget-used, priorRequests+used)
		}
		if err := storeMoneyFlow(repo, code, rows); err != nil {
			return cov, used, err
		}
		cov = extendMoneyFlowCoverage(cov, moneyFlowDates(rows))
	}
	pages := used
	for !moneyFlowBackfillDone(cov, historyStart) {
		if used >= budget || pages >= moneyFlowMaxPages {
			break
		}
		end, ok := dayBefore(cov.oldest)
		if !ok {
			break
		}
		prevOldest := cov.oldest
		rows, err := fetch(end)
		if err != nil {
			moneyFlowEastmoneyDown.Store(true)
			logger.SugaredLogger.Warnf("khunter 东财资金流翻页失败 %s，改新浪补缺: %v", code, err)
			cov2, used2, err2 := syncSinaMoneyFlow(ctx, repo, code, through, historyStart, cov, budget-used, priorRequests+used)
			return cov2, used + used2, err2
		}
		dates := moneyFlowDates(rows)
		if moneyFlowEndIgnored(prevOldest, dates) {
			// end 被忽略说明东财资金流历史已被服务端降级（只回最新一段），
			// 继续翻页只会原地打转，还会把 floor 错记成"已探到底"。
			// 新浪 ssl_qsfx_lscjfb 能给全史，整只股票改走新浪。
			moneyFlowEastmoneyDown.Store(true)
			logger.SugaredLogger.Warnf("khunter 东财资金流历史被截断 %s（end 被忽略），改新浪补缺", code)
			cov2, used2, err2 := syncSinaMoneyFlow(ctx, repo, code, through, historyStart, cov, budget-used, priorRequests+used)
			return cov2, used + used2, err2
		}
		oldest, exhausted := moneyFlowSourceExhausted(prevOldest, dates, moneyFlowPageLimit)
		if err := storeMoneyFlow(repo, code, rows); err != nil {
			return cov, used, err
		}
		cov.oldest = oldest
		cov = extendMoneyFlowCoverage(cov, dates)
		cov.oldest = oldest
		pages++
		if !exhausted {
			continue
		}
		floor := cov.oldest
		if floor == "" {
			floor = prevOldest
		}
		cov.floor = floor
		if err := repo.SaveMoneyFlowFloor(code, floor); err != nil {
			return cov, used, err
		}
		if floor == prevOldest {
			logger.SugaredLogger.Warnf("khunter 资金流 %s 接口没有 %s 之前的数据，停止回补", code, prevOldest)
		}
		break
	}
	return cov, used, nil
}

// syncSinaMoneyFlow 东财不可达时按页补新浪资金流。已有日期不覆盖。
func syncSinaMoneyFlow(ctx context.Context, repo *Repo, code, through, historyStart string, cov moneyFlowCoverage, budget, priorRequests int) (moneyFlowCoverage, int, error) {
	const pageSize = 500
	used := 0
	for page := 1; page <= moneyFlowMaxPages; page++ {
		if used >= budget {
			break
		}
		select {
		case <-ctx.Done():
			return cov, used, ctx.Err()
		default:
		}
		if used > 0 || priorRequests > 0 {
			time.Sleep(moneyFlowGap)
		}
		used++
		rows, err := moneyFlowSinaPage(code, page, pageSize)
		if err != nil {
			return cov, used, err
		}
		kept := make([]models.StockMoneyDataHis, 0, len(rows))
		for _, row := range rows {
			if row.Date != "" && (through == "" || row.Date <= through) {
				kept = append(kept, row)
			}
		}
		if err := storeMoneyFlowNew(repo, code, kept); err != nil {
			return cov, used, err
		}
		prevOldest := cov.oldest
		cov = extendMoneyFlowCoverage(cov, moneyFlowDates(kept))
		exhausted := len(rows) < pageSize || (prevOldest != "" && cov.oldest == prevOldest)
		if exhausted || moneyFlowBackfillDone(cov, historyStart) {
			if exhausted && cov.oldest != "" {
				cov.floor = cov.oldest
				if err := repo.SaveMoneyFlowFloor(code, cov.floor); err != nil {
					return cov, used, err
				}
			}
			break
		}
	}
	return cov, used, nil
}

func storeMoneyFlow(repo *Repo, code string, rows []models.StockMoneyDataHis) error {
	return writeMoneyFlow(repo, code, rows, true)
}

func storeMoneyFlowNew(repo *Repo, code string, rows []models.StockMoneyDataHis) error {
	return writeMoneyFlow(repo, code, rows, false)
}

func writeMoneyFlow(repo *Repo, code string, rows []models.StockMoneyDataHis, overwrite bool) error {
	out := make([]models.KhunterMoneyFlowDaily, 0, len(rows))
	for _, h := range rows {
		row, ok := moneyFlowDaily(code, h)
		if ok {
			out = append(out, row)
		}
	}
	if len(out) == 0 {
		return nil
	}
	if overwrite {
		return repo.UpsertMoneyFlow(out)
	}
	return repo.InsertMoneyFlowIgnore(out)
}

func moneyFlowDaily(code string, h models.StockMoneyDataHis) (models.KhunterMoneyFlowDaily, bool) {
	if h.Date == "" {
		return models.KhunterMoneyFlowDaily{}, false
	}
	row := models.KhunterMoneyFlowDaily{Code: code, Date: h.Date}
	row.MainNet, _ = convertor.ToFloat(h.F62)
	row.MainRatio, _ = convertor.ToFloat(h.F184)
	row.SuperLgNet, _ = convertor.ToFloat(h.F66)
	row.SuperLgRatio, _ = convertor.ToFloat(h.F69)
	row.LgNet, _ = convertor.ToFloat(h.F72)
	row.LgNetRatio, _ = convertor.ToFloat(h.F75)
	row.MdNet, _ = convertor.ToFloat(h.F78)
	row.MdRatio, _ = convertor.ToFloat(h.F81)
	row.SmNet, _ = convertor.ToFloat(h.F84)
	row.SmNetRatio, _ = convertor.ToFloat(h.F87)
	row.Close, _ = convertor.ToFloat(h.F2)
	row.PctChg, _ = convertor.ToFloat(h.F3)
	return row, true
}

func moneyFlowDates(rows []models.StockMoneyDataHis) []string {
	out := make([]string, 0, len(rows))
	for _, h := range rows {
		if h.Date != "" {
			out = append(out, h.Date)
		}
	}
	return out
}

func extendMoneyFlowCoverage(cov moneyFlowCoverage, dates []string) moneyFlowCoverage {
	for _, d := range dates {
		if d == "" {
			continue
		}
		if cov.oldest == "" || d < cov.oldest {
			cov.oldest = d
		}
		if cov.newest == "" || d > cov.newest {
			cov.newest = d
		}
	}
	return cov
}

func normalizeMoneyFlowDate(d string) string {
	if d == "" {
		return ""
	}
	t, err := timeutil.ParseDate(d)
	if err != nil {
		return ""
	}
	return timeutil.DateStr(t)
}

func moneyFlowHistoryStart(through string) string {
	t, err := timeutil.ParseDate(through)
	if err != nil {
		return ""
	}
	return timeutil.DateStr(t.AddDate(-moneyFlowHistoryYears, 0, 0))
}

func dayBefore(date string) (string, bool) {
	t, err := timeutil.ParseDate(date)
	if err != nil {
		return "", false
	}
	return timeutil.DateStr(t.AddDate(0, 0, -1)), true
}

// moneyFlowCaughtUp 尾部已到 through，且要么早于回看起点，要么源数据已经探到底。
func moneyFlowCaughtUp(oldest, newest, floor, through, historyStart string) bool {
	if newest == "" || through == "" || newest < through {
		return false
	}
	if floor != "" {
		return true
	}
	return oldest != "" && historyStart != "" && oldest <= historyStart
}

func moneyFlowBackfillDone(cov moneyFlowCoverage, historyStart string) bool {
	if cov.floor != "" || cov.oldest == "" {
		return true
	}
	return historyStart != "" && cov.oldest <= historyStart
}

// moneyFlowEndIgnored 判断这一页是否说明东财忽略了 end 参数。
// 合法翻页传入 end=dayBefore(prevOldest)，返回的日期必然早于 prevOldest；
// 若返回的最新日期仍不早于 prevOldest，说明服务端降级（只回最新一段）。
// dates 为空表示真探到底，不算截断。
func moneyFlowEndIgnored(prevOldest string, dates []string) bool {
	oldest := ""
	for _, d := range dates {
		if d != "" && (oldest == "" || d < oldest) {
			oldest = d
		}
	}
	return oldest != "" && prevOldest != "" && oldest >= prevOldest
}

// moneyFlowSourceExhausted 判断这一页之后还要不要继续往前翻。
// 没有更早的日期，视为源数据到头。
// 条数很少（不足 100 且少于请求量）也视为自然结尾。
// 正好顶在 120 这类接口上限时不能停：那是分页，不是历史终点。
// 注意：end 被忽略（返回日期不早于 prevOldest）已在调用方按截断改走新浪，不会走到这里。
func moneyFlowSourceExhausted(prevOldest string, dates []string, limit int) (string, bool) {
	oldest := prevOldest
	n := 0
	for _, d := range dates {
		if d == "" {
			continue
		}
		n++
		if oldest == "" || d < oldest {
			oldest = d
		}
	}
	if n == 0 || oldest == prevOldest {
		return oldest, true
	}
	if limit > 0 && n < limit && n < 100 {
		return oldest, true
	}
	return oldest, false
}
