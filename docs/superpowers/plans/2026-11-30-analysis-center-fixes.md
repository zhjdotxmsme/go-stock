# 分析中心逻辑修复 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修掉分析中心会误导操作的状态、数字和入口：流水线失败不再报成功，确认跳过原因能看见，详情涨幅/置信度用 Kronos 原单位，技术画像按信号日，步骤条跟上真实阶段，单股预测结果回到界面，旧链接不再把人带到不存在的 Tab。

**Architecture:** 状态文案收成纯函数 `assemblePipelineStatus`，由一次启动的内存结果（`pipelineLaunch`）决定，不再用「全表最新交易日的成功汇总」冒充本次运行。展示步骤改成数据获取 / 候选筛选 / 观察落库 / 确认退出，Kronos 只作为旁路标记。详情和预测弹窗共用同一套百分数格式化。不改 khunter 五维评分，不打开 `khunter_kronos.json` 的 `enable`。

**Tech Stack:** Go（`backend/data/analysis`、`backend/data/khunter`）、Vue 3 + Naive UI、Wails 绑定手工维护、`go test`、`node --test`。

## Global Constraints

- 带资源的结构体必须走构造函数。本计划不新增 `data.StockDataApi{}`。预测仍走已有的 `data.PredictKLine`。
- 解析外部日期用 `backend/util/timeutil`。禁止新增裸 `time.Parse`。业务日期保持 `"2006-01-02"`。
- 股票代码保持库内已有格式（`sh600519` 这一类）。本计划不在业务代码里拼接市场前缀。
- Wails 构建使用 `-skipbindings`。本计划不改 `AnalysisCenterHandler` 的方法签名，因此不改 `frontend/wailsjs/go/handler/AnalysisCenterHandler.js`。新增的 JSON 字段靠 Go struct tag 透出，前端改 `frontend/src/components/analysis/recommend.ts` 里的本地类型。
- 定向测试，不跑会访问网络的全包用例。Go：`go test ./backend/data/analysis/ -count=1 -run <Name>`。前端：在 `frontend/` 下执行 `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`。
- 安装目录 `D:\_installers\go-stock` 的 `config/khunter_kronos.json` 保持 `"enable": false`。修复不依赖打开因子开关。
- 执行每个 Task 的 Commit 步骤前先停下来，得到用户明确同意再 `git commit`。未同意则不要提交。
- 不把 Kronos 因子并进 `scorer.Score`。不删除 daily_pick。不在共享 K 线图上新做预测叠加（`StockLightweightKlineChart` 已有内部的 `renderKronosForecast`，那是另一条入口；本计划用弹窗把结果交回用户）。

## 证据（2026-11-30 安装版日志）

- 12:05:59「一键开始分析」实际跑的是 `tradeDate=2026-11-23`，扫描 16 条信号，没有 Kronos 因子日志。
- 12:37:35 对 `2026-11-30` 打出 `确认跳过: kline data not ready...覆盖率 1.9%`。`GetPipelineStatus` 把汇总 `Message` 换成「最近运行: 日期」，这段原因到不了分析中心。
- 12:39:25、12:39:36、12:39:40 在 `2026-11-27` 仍在跑时连点，没有第二条 `pipeline start`。锁有效。假成功发生在启动错误被丢掉、轮询又读到更晚交易日的成功汇总时。
- `ChangePct` 注释是「涨跌 %」，`Confidence` 是 0~100（`backend/data/kronos_service.go` 的 `KronosForecast`）。详情页 `fmtPct` 再乘 100。

## 文件职责

- 修改 `backend/data/analysis/analysis_center_service.go`：启动结果、状态组装、步骤映射、推荐列表不再先按原始分截断、详情按信号日画像、混分贡献用分差。
- 修改 `backend/data/analysis/analysis_center_service_test.go`：状态组装与排序截断的失败测试。
- 修改 `backend/data/khunter/pipeline.go`：确认阶段 `setStep("confirm")`，导出 `KronosFactorRunning()`。
- 修改 `frontend/src/components/analysis/recommend.ts`：Tab 别名、百分数格式、行上的预测摘要字段。
- 修改 `frontend/tests/analysis-center.test.ts`：别名与百分数断言。现有用例把未知 Tab 期望成 `recommend`，和当前代码不一致，本计划一并改成 `pipeline`。
- 修改 `frontend/src/components/analysis/SmartPipeline.vue`：1 起始步骤下标、失败/确认跳过文案、日期空值、预测弹窗、AI 推荐入口。
- 修改 `frontend/src/components/analysis/PipelineTable.vue`：降级与无因子分开，AI 列读预测摘要。
- 修改 `frontend/src/components/analysis/PipelineDetail.vue`：涨幅、置信度、权重分三个格式函数。
- 修改 `frontend/src/router/router.js`：`/daily-pick` 的 query 改为 `tab=pipeline`。
- 修改 `frontend/src/config/navigation.js`：注释改为「入口在分析中心智能流水线页头」。

---

### Task 1: 流水线状态按本次启动组装

**Files:**
- Modify: `backend/data/analysis/analysis_center_service.go`（`PipelineStatus`、`GetPipelineStatus`、`mapPipelineStep` 附近）
- Test: `backend/data/analysis/analysis_center_service_test.go`

**Interfaces:**
- Consumes: `models.KhunterRunSummary` 的 `TradeDate`、`Status`、`Message`。
- Produces:
  - `type statusInput struct { LaunchErr, LaunchTradeDate, KhunterStep string; KhunterRunning, KronosBusy bool; Summary *models.KhunterRunSummary; SummaryErr error }`
  - `func assemblePipelineStatus(in statusInput) (PipelineStatus, error)`
  - `PipelineStatus` 增加 `Warning string \`json:"warning,omitempty"\`` 与 `KronosBusy bool \`json:"kronosBusy"\``
  - `func mapPipelineStep(khStep string) string` 的新映射见下面的实现（Task 3 的前端按这个 key 点亮）

- [ ] **Step 1: Write the failing test**

在 `analysis_center_service_test.go` 末尾追加：

```go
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

func TestMapPipelineStepMatchesVisibleStages(t *testing.T) {
	if mapPipelineStep("score") != "scan" || mapPipelineStep("observe") != "observe" {
		t.Fatal("score 属于候选筛选，observe 必须单独成步")
	}
	if mapPipelineStep("kronos") != "observe" || mapPipelineStep("confirm") != "confirm" {
		t.Fatal("kronos 旁路停在观察步，确认阶段必须点亮 confirm")
	}
}
```

文件顶部的 import 补上 `"gorm.io/gorm"`（`errors` 已有）。

- [ ] **Step 2: Run test to verify it fails**

Run: `go test ./backend/data/analysis/ -count=1 -run "TestAssemblePipelineStatus|TestMapPipelineStepMatchesVisibleStages"`

Expected: FAIL，`assemblePipelineStatus` 未定义，`mapPipelineStep("observe")` 目前返回 `scan`。

- [ ] **Step 3: Write minimal implementation**

把 `PipelineStatus` 扩成：

```go
type PipelineStatus struct {
	Running    bool   `json:"running"`
	Step       string `json:"step"`
	Message    string `json:"message"`
	Error      string `json:"error"`
	Warning    string `json:"warning,omitempty"`
	KronosBusy bool   `json:"kronosBusy"`
}
```

把 `pipelineSteps` 换成真正会走到的四步（Kronos 不是主步骤；`enable:false` 时根本不会 `setStep("kronos")`）：

```go
var pipelineSteps = []PipelineStep{
	{Key: "data", Label: "数据获取", Description: "全市场清单与本地日K"},
	{Key: "scan", Label: "候选筛选", Description: "策略扫描与五维评分"},
	{Key: "observe", Label: "观察落库", Description: "达阈值的候选写入观察"},
	{Key: "confirm", Label: "确认退出", Description: "数据就绪后确认，并处理持仓退出"},
}
```

替换 `mapPipelineStep`：

```go
func mapPipelineStep(khStep string) string {
	switch khStep {
	case "data":
		return "data"
	case "scan", "score":
		return "scan"
	case "observe", "kronos":
		return "observe"
	case "confirm":
		return "confirm"
	default:
		return ""
	}
}
```

在 `mapPipelineStep` 后面新增纯函数（先不要改 `GetPipelineStatus` 的函数体，Task 2 再接线）：

```go
type statusInput struct {
	LaunchErr       string
	LaunchTradeDate string
	KhunterRunning  bool
	KhunterStep     string
	KronosBusy      bool
	Summary         *models.KhunterRunSummary
	SummaryErr      error
}

func assemblePipelineStatus(in statusInput) (PipelineStatus, error) {
	if in.LaunchErr != "" {
		return PipelineStatus{
			Running: false,
			Step:    "data",
			Error:   in.LaunchErr,
			Message: "流水线未启动",
		}, nil
	}
	if in.KhunterRunning {
		step := mapPipelineStep(in.KhunterStep)
		if step == "" {
			step = "data"
		}
		return PipelineStatus{
			Running:    true,
			Step:       step,
			Message:    "流水线运行中",
			KronosBusy: in.KronosBusy,
		}, nil
	}
	if in.SummaryErr != nil {
		if errors.Is(in.SummaryErr, gorm.ErrRecordNotFound) {
			msg := "尚无运行记录"
			if in.LaunchTradeDate != "" {
				msg = in.LaunchTradeDate + " 尚无运行记录"
			}
			return PipelineStatus{Running: false, Message: msg}, nil
		}
		return PipelineStatus{}, in.SummaryErr
	}
	if in.Summary == nil {
		return PipelineStatus{Running: false, Message: "尚无运行记录"}, nil
	}
	st := PipelineStatus{
		Running: false,
		Step:    "done",
		Message: in.Summary.Message,
	}
	if st.Message == "" {
		st.Message = "最近运行: " + in.Summary.TradeDate
	}
	if in.Summary.Status == "failed" {
		st.Error = in.Summary.Message
		// 汇总只知道整次失败，不知道停在哪一步。留空步骤，避免把前面的步骤画成已完成。
		st.Step = ""
	}
	if strings.Contains(in.Summary.Message, "确认跳过") {
		st.Warning = in.Summary.Message
	}
	return st, nil
}
```

`analysis` 包已 import `errors`、`strings`、`gorm.io/gorm`。若 `gorm` 尚未引入，补上。

- [ ] **Step 4: Run test to verify it passes**

Run: `go test ./backend/data/analysis/ -count=1 -run "TestAssemblePipelineStatus|TestMapPipelineStepMatchesVisibleStages"`

Expected: PASS

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add backend/data/analysis/analysis_center_service.go backend/data/analysis/analysis_center_service_test.go
git commit -m "fix: 分析中心按本次启动组装流水线状态"
```

---

### Task 2: 把启动错误接进状态查询

**Files:**
- Modify: `backend/data/analysis/analysis_center_service.go`（`RunPipeline`、`GetPipelineStatus`、`GetPipelineResult`）
- Modify: `backend/data/khunter/pipeline.go`（在 `IsRunning` 旁边导出旁路状态；在确认块之前 `setStep("confirm")`）
- Test: `backend/data/analysis/analysis_center_service_test.go`

**Interfaces:**
- Consumes: Task 1 的 `assemblePipelineStatus`、`statusInput`。
- Produces:
  - `func notePipelineStart(tradeDate string)`
  - `func notePipelineFinish(tradeDate, errText string)`
  - `func currentLaunch() (tradeDate, errText string)`
  - `khunter.KronosFactorRunning() bool`
  - `GetPipelineStatus` 与 `GetPipelineResult` 签名不变

- [ ] **Step 1: Write the failing test**

追加：

```go
func TestLaunchErrorIsWhatStatusReports(t *testing.T) {
	notePipelineStart("2026-11-27")
	notePipelineFinish("2026-11-27", "狩猎场流水线正在运行，请等待当前运行结束")
	t.Cleanup(func() { notePipelineStart(""); notePipelineFinish("", "") })

	date, errText := currentLaunch()
	if date != "2026-11-27" || errText == "" {
		t.Fatalf("启动失败必须留在本次启动记录里: %s %s", date, errText)
	}
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `go test ./backend/data/analysis/ -count=1 -run TestLaunchErrorIsWhatStatusReports`

Expected: FAIL，`notePipelineStart` 未定义。

- [ ] **Step 3: Write minimal implementation**

在 `pipelineBusy` 旁边增加本次启动记录。成功收尾时把 `err` 写成空字符串，避免上一次失败粘住：

```go
var pipelineLaunch struct {
	mu        sync.Mutex
	tradeDate string
	err       string
}

func notePipelineStart(tradeDate string) {
	pipelineLaunch.mu.Lock()
	pipelineLaunch.tradeDate = tradeDate
	pipelineLaunch.err = ""
	pipelineLaunch.mu.Unlock()
}

func notePipelineFinish(tradeDate, errText string) {
	pipelineLaunch.mu.Lock()
	pipelineLaunch.tradeDate = tradeDate
	pipelineLaunch.err = errText
	pipelineLaunch.mu.Unlock()
}

func currentLaunch() (string, string) {
	pipelineLaunch.mu.Lock()
	defer pipelineLaunch.mu.Unlock()
	return pipelineLaunch.tradeDate, pipelineLaunch.err
}
```

替换 `RunPipeline` 的 goroutine。`khunter.RunPipeline` 在锁冲突和迁移失败时不会写汇总，所以这里的 `err` 必须留下。正常跑完时 `err == nil`，确认跳过写在汇总 `Message` 里，由 Task 1 的组装函数透出：

```go
func (s *AnalysisCenterService) RunPipeline(tradeDate string) error {
	if db.Dao == nil {
		return errNoDB
	}
	if !pipelineBusy.CompareAndSwap(false, true) {
		return errors.New("流水线正在运行，请等待当前运行结束")
	}
	notePipelineStart(tradeDate)
	go func() {
		defer pipelineBusy.Store(false)
		res, err := khunter.RunPipeline(context.Background(), tradeDate)
		finishedDate := tradeDate
		if res != nil && res.TradeDate != "" {
			finishedDate = res.TradeDate
		}
		if err != nil {
			notePipelineFinish(finishedDate, err.Error())
			return
		}
		notePipelineFinish(finishedDate, "")
	}()
	return nil
}
```

`khunter.PipelineResult.TradeDate` 是 `string`（`backend/data/khunter/pipeline.go` 第 56 行）。用它作为 `finishedDate`。

替换 `GetPipelineStatus`：

```go
func (s *AnalysisCenterService) GetPipelineStatus() (PipelineStatus, error) {
	if db.Dao == nil {
		return PipelineStatus{}, errNoDB
	}
	launchDate, launchErr := currentLaunch()
	sum, sumErr := summaryForLaunch(launchDate)
	return assemblePipelineStatus(statusInput{
		LaunchErr:       launchErr,
		LaunchTradeDate: launchDate,
		KhunterRunning:  khunter.IsRunning() || pipelineBusy.Load(),
		KhunterStep:     khunter.CurrentStep(),
		KronosBusy:      khunter.KronosFactorRunning(),
		Summary:         sum,
		SummaryErr:      sumErr,
	})
}

func summaryForLaunch(tradeDate string) (*models.KhunterRunSummary, error) {
	q := db.Dao.Model(&models.KhunterRunSummary{}).Order("trade_date DESC")
	if strings.TrimSpace(tradeDate) != "" {
		q = q.Where("trade_date = ?", tradeDate)
	}
	var sum models.KhunterRunSummary
	err := q.First(&sum).Error
	if err != nil {
		return nil, err
	}
	return &sum, nil
}
```

`GetPipelineResult` 在调用 `GetPipelineStatus` 之前不变：它本来就用当前启动的状态。选中的交易日和启动日不一致时，列表仍按 `tradeDate` 过滤（现有 `GetRecommendations`），状态条表示的是最近一次启动，不要再改成别的日期的汇总。

在 `backend/data/khunter/pipeline.go` 的 `IsRunning` 下面增加：

```go
func KronosFactorRunning() bool { return kronosRunning.Load() }
```

在确认块之前（现有 `if len(pending) > 0 && len(tradeDates) > 0` 的紧上方）加一行：

```go
setStep("confirm")
```

这样 12:37 那种「扫描已结束、正在判断确认」的阶段会落到 `confirm`，而不是停在 `observe` 或空白。

- [ ] **Step 4: Run test to verify it passes**

Run: `go test ./backend/data/analysis/ -count=1 -run "TestLaunchErrorIsWhatStatusReports|TestAssemblePipelineStatus|TestGetRecommendations"`

Expected: PASS。`go vet ./backend/data/analysis/ ./backend/data/khunter/` 无输出。

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add backend/data/analysis/analysis_center_service.go backend/data/analysis/analysis_center_service_test.go backend/data/khunter/pipeline.go
git commit -m "fix: 分析中心保留本次流水线的启动失败"
```

---

### Task 3: 步骤条用 1 起始下标，并显示警告

**Files:**
- Modify: `frontend/src/components/analysis/recommend.ts`（`PipelineStatus`）
- Modify: `frontend/src/components/analysis/SmartPipeline.vue`（`currentStepIndex`、`stepStatus`、完成提示）
- Test: `frontend/tests/analysis-center.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `step` 取值 `data|scan|observe|confirm|done`，以及 `error`、`warning`、`kronosBusy`。
- Produces: `export function stepIndex(step: string, keys: string[], running: boolean): number`。返回值给 Naive UI `n-steps` 的 `current`，从 1 起算。空闲且 `step === 'done'` 时返回 `keys.length`，配合父级 `status="finish"` 四步都结束。运行中 `data` 返回 1，不是 0。

- [ ] **Step 1: Write the failing test**

把 `analysis-center.test.ts` 的 import 加上 `stepIndex`，并追加：

```ts
test('步骤下标从 1 起，完成时停在最后一步', () => {
  const keys = ['data', 'scan', 'observe', 'confirm']
  assert.equal(stepIndex('data', keys, true), 1)
  assert.equal(stepIndex('scan', keys, true), 2)
  assert.equal(stepIndex('confirm', keys, true), 4)
  assert.equal(stepIndex('done', keys, false), 4)
  assert.equal(stepIndex('', keys, false), 0)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run（工作目录 `frontend/`）: `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`

Expected: FAIL，`stepIndex` 不是导出。

- [ ] **Step 3: Write minimal implementation**

`recommend.ts` 的 `PipelineStatus` 增加 `warning?: string` 与 `kronosBusy?: boolean`。追加：

```ts
/** Naive UI n-steps 的 current 从 1 起。完成态用步骤数，让最后一步也处于 finish。 */
export function stepIndex(step: string, keys: string[], running: boolean): number {
  if (!running && step === 'done') return keys.length
  const idx = keys.indexOf(step)
  if (idx < 0) return 0
  return idx + 1
}
```

`SmartPipeline.vue` 用它替换 `currentStepIndex`：

```ts
const currentStepIndex = computed(() =>
  stepIndex(status.value?.step ?? '', steps.value.map(s => s.key), running.value),
)
```

`stepStatus`：有 `error` 时 `'error'`，运行中 `'process'`，有 `warning` 时 `'error'` 会把确认跳过画成失败，所以警告保持 `'finish'`，另外加一条 `n-alert`：

```vue
<n-alert v-if="status?.warning" type="warning" :bordered="false" style="margin-bottom: 12px">
  {{ status.warning }}
</n-alert>
```

运行中若 `status.kronosBusy`，在步骤条下加 `<n-tag size="small" type="info">Kronos 因子计算中</n-tag>`。`enable: false` 时这个标记不会出现。

`startPolling` 的结束分支改成先看错误和警告，再报成功：

```ts
if (s.error) {
  message.error(`流水线失败:${s.error}`)
} else if (s.warning) {
  message.warning(s.warning)
} else {
  message.success('分析完成')
}
```

`message` 来自已经引入的 `useMessage()`。Naive UI 的 `useMessage` 含 `warning`。

- [ ] **Step 4: Run test to verify it passes**

Run（`frontend/`）: `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`

Expected: PASS（若 Task 6 还没改 Tab 用例，本任务不要改那两条断言；它们现在期望 `recommend`，和现行 `tabFromQuery` 不一致。先只保证新增的 `stepIndex` 用例通过。若整文件因旧断言失败，把那两条期望暂改为现行行为 `pipeline`，Task 6 再补 `recommend` 别名断言。）

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add frontend/src/components/analysis/recommend.ts frontend/src/components/analysis/SmartPipeline.vue frontend/tests/analysis-center.test.ts
git commit -m "fix: 分析中心步骤条按真实阶段从 1 起算"
```

---

### Task 4: 详情数字用 Kronos 原单位，画像按信号日

**Files:**
- Modify: `frontend/src/components/analysis/recommend.ts`
- Modify: `frontend/src/components/analysis/PipelineDetail.vue`
- Modify: `backend/data/analysis/analysis_center_service.go`（`GetPipelineDetail`、删除 `getTechProfile` 与 `getRecentKlineBars`）
- Test: `frontend/tests/analysis-center.test.ts`
- Test: `backend/data/analysis/analysis_center_service_test.go`

**Interfaces:**
- Consumes: `khunter.GetTechProfile(ctx, code, signalDate)`，返回 `map[string]any`，`sections` 的动态类型是 `[]models.TechSection`。`KronosForecast.ChangePct` 已是百分数，`Confidence` 是 0~100，因子 `Weight` 是 0~1。
- Produces:
  - `formatChangePct(v: number | null | undefined): string`，`2.5` → `"+2.5%"`，`-1.2` → `"-1.2%"`
  - `formatConfidence(v)`，`72` → `"72/100"`
  - `formatWeight(v)`，`0.05` → `"5.0%"`
  - `func factorContribution(score, factorScore, weight float64, degraded bool) float64`。降级返回 0。否则 `round2((factorScore-score)*weight)`，这是混分相对原始分的增减，不是 `factorScore*weight`。

- [ ] **Step 1: Write the failing test**

前端追加：

```ts
import { formatChangePct, formatConfidence, formatWeight } from '../src/components/analysis/recommend.ts'

test('涨幅和置信度不再乘 100，权重仍按小数转百分数', () => {
  assert.equal(formatChangePct(2.5), '+2.5%')
  assert.equal(formatChangePct(-1.2), '-1.2%')
  assert.equal(formatChangePct(0), '0.0%')
  assert.equal(formatConfidence(72), '72/100')
  assert.equal(formatWeight(0.05), '5.0%')
  assert.equal(formatChangePct(undefined), '-')
})
```

后端追加：

```go
func TestFactorContributionIsBlendDelta(t *testing.T) {
	// 80*(1-0.05)+60*0.05 = 79，贡献是 -1，不是 60*0.05=3
	if got := factorContribution(80, 60, 0.05, false); got != -1 {
		t.Fatalf("混分贡献应为 -1，得到 %v", got)
	}
	if got := factorContribution(80, 50, 0.05, true); got != 0 {
		t.Fatalf("降级不参与混分，贡献应为 0，得到 %v", got)
	}
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `go test ./backend/data/analysis/ -count=1 -run TestFactorContributionIsBlendDelta`

Run（`frontend/`）: `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`

Expected: FAIL，三个格式函数和 `factorContribution` 未定义。

- [ ] **Step 3: Write minimal implementation**

`recommend.ts`：

```ts
export function formatChangePct(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-'
  const sign = v > 0 ? '+' : ''
  return `${sign}${v.toFixed(1)}%`
}

export function formatConfidence(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-'
  return `${Math.round(v)}/100`
}

export function formatWeight(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-'
  return `${(v * 100).toFixed(1)}%`
}
```

`PipelineDetail.vue` 删掉 `fmtPct`。预测涨幅用 `formatChangePct`，置信度用 `formatConfidence`，权重用 `formatWeight`。方向除 `up` / `down` 外显示「持平」，标签类型 `default`，不要把空方向画成下跌。

Go：

```go
func factorContribution(score, factorScore, weight float64, degraded bool) float64 {
	if degraded || weight <= 0 {
		return 0
	}
	return round2((factorScore - score) * weight)
}
```

`GetPipelineDetail` 里技术面改为：

```go
if profile, err := khunter.GetTechProfile(context.Background(), code, signalDate); err == nil {
	detail.Tech = techDetailFromProfile(profile)
}
```

```go
func techDetailFromProfile(profile map[string]any) *PipelineTechDetail {
	if profile == nil {
		return nil
	}
	trend, _ := profile["trend"].(string)
	volume, _ := profile["volume"].(string)
	position, _ := profile["position"].(string)
	momentum, _ := profile["momentum"].(string)
	sections := make([]struct {
		Title string `json:"title"`
		Text  string `json:"text"`
	}, 0)
	if secs, ok := profile["sections"].([]models.TechSection); ok {
		for _, sec := range secs {
			sections = append(sections, struct {
				Title string `json:"title"`
				Text  string `json:"text"`
			}{Title: sec.Title, Text: sec.Text})
		}
	}
	return &PipelineTechDetail{
		Trend: trend, Volume: volume, Position: position, Momentum: momentum, Sections: sections,
	}
}
```

因子贡献用观察的 `Score`：

```go
contribution := factorContribution(obs.Score, pred.FactorScore, pred.Weight, pred.DegradedReason != "")
```

先查出 `obs`，再算贡献。解析出 `Forecast` 时也写入 `Degraded` / `DegradedReason`，不要因为 JSON 能解析就丢掉降级标记。

删除 `getTechProfile` 和 `getRecentKlineBars`，以及 `PipelineDetail.KlineBars` 的赋值。前端图组件不读 `klineBars`，留着会让人以为画出的是信号日 K 线。`PipelineDetail.vue` 里把图卡标题从「K线技术图」改成「最新行情」：

```vue
<n-card size="small" title="最新行情" :bordered="false" class="kline-card">
```

`PipelineKlineBar` 类型留在 `recommend.ts`，后端不再填充。

- [ ] **Step 4: Run test to verify it passes**

Run: `go test ./backend/data/analysis/ -count=1 -run "TestFactorContributionIsBlendDelta|TestGetRecommendations|TestGetForecast"`

Run（`frontend/`）: `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add backend/data/analysis/analysis_center_service.go backend/data/analysis/analysis_center_service_test.go frontend/src/components/analysis/recommend.ts frontend/src/components/analysis/PipelineDetail.vue frontend/tests/analysis-center.test.ts
git commit -m "fix: 分析详情按信号日画像并使用 Kronos 原单位"
```

---

### Task 5: 单股预测结果回到列表和弹窗

**Files:**
- Modify: `backend/data/analysis/analysis_center_service.go`（`RecommendRow`、`GetRecommendations` 组装循环）
- Modify: `frontend/src/components/analysis/recommend.ts`（`RecommendRow`）
- Modify: `frontend/src/components/analysis/PipelineTable.vue`
- Modify: `frontend/src/components/analysis/SmartPipeline.vue`
- Test: `backend/data/analysis/analysis_center_service_test.go`

**Interfaces:**
- Consumes: `models.KhunterKronosPrediction.ForecastJSON`，内容是 `data.KronosPrediction`。`PredictJob.ResultJSON`（json 名 `resultJson`）同样是这份结构。`formatChangePct` 来自 Task 4。
- Produces: `RecommendRow` 增加
  - `HasForecast bool \`json:"hasForecast"\``
  - `ForecastDirection string \`json:"forecastDirection,omitempty"\``
  - `ForecastChangePct float64 \`json:"forecastChangePct,omitempty"\``
  只有未降级且 `Summary != nil` 时 `HasForecast=true`。交互预测不写入因子表；弹窗直接读任务的 `resultJson`。

- [ ] **Step 1: Write the failing test**

追加到 `TestGetRecommendationsBlendsFactor` 同一文件：

```go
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `go test ./backend/data/analysis/ -count=1 -run TestGetRecommendationsExposesForecastSummary`

Expected: FAIL，`HasForecast` 为 false。

- [ ] **Step 3: Write minimal implementation**

在组装 `RecommendRow`、且 `p.DegradedReason == ""` 的分支里：

```go
if p.ForecastJSON != "" {
	var forecast data.KronosPrediction
	if json.Unmarshal([]byte(p.ForecastJSON), &forecast) == nil && forecast.Summary != nil {
		row.HasForecast = true
		row.ForecastDirection = forecast.Summary.Direction
		row.ForecastChangePct = forecast.Summary.ChangePct
	}
}
```

`PipelineTable.vue` 的 Kronos 列：`row.degraded` 显示警告标签「降级」；`row.hasFactor` 显示分数乘权重；其余显示「无因子」。不要再用「未启用」，那会把降级和没跑因子说成同一件事。

AI 列：`row.hasForecast` 时用 `formatChangePct(row.forecastChangePct)`，否则 `—`。

`SmartPipeline.vue` 的 `pollPredictJob` 在 `done` 时解析 `job.resultJson`。结构与 `RecommendView.vue` 的 `pollJob` 相同：`JSON.parse` 后取出 `summary` 和 `bars`，打开一个已有样式可照搬的 `n-modal`。涨幅用 `formatChangePct(summary.changePct)`，置信度用 `formatConfidence(summary.confidence)`。解析失败只提示「预测结果无法显示」，不要再靠 `refresh()` 假装列表已更新。`onUnmounted` 清掉这个 `setTimeout`。预测任务仍不写入 `KhunterKronosPrediction`。

前端 `RecommendRow` 补上三个字段：`hasForecast: boolean`、`forecastDirection?: string`、`forecastChangePct?: number`。

- [ ] **Step 4: Run test to verify it passes**

Run: `go test ./backend/data/analysis/ -count=1 -run "TestGetRecommendations"`

Expected: PASS

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add backend/data/analysis/analysis_center_service.go frontend/src/components/analysis/recommend.ts frontend/src/components/analysis/PipelineTable.vue frontend/src/components/analysis/SmartPipeline.vue
git commit -m "fix: 分析中心展示预测摘要和单股预测结果"
```

---

### Task 6: 旧入口和空日期

**Files:**
- Modify: `frontend/src/components/analysis/recommend.ts`（`tabFromQuery`）
- Modify: `frontend/src/router/router.js`（`/daily-pick` 那一行）
- Modify: `frontend/src/components/analysis/SmartPipeline.vue`（日期、页头链接）
- Modify: `frontend/src/config/navigation.js`（股票推荐那条注释）
- Test: `frontend/tests/analysis-center.test.ts`

**Interfaces:**
- Consumes: `ANALYSIS_TABS = ['pipeline', 'khunter', 'workbench', 'kline']`。路由名 `researchRecommends` 已存在。
- Produces: `tabFromQuery('recommend') === 'pipeline'`，`tabFromQuery('nope') === 'pipeline'`。`/daily-pick` 重定向 query 为 `{ tab: 'pipeline' }`。

- [ ] **Step 1: Write the failing test**

替换现有「未知 tab 回落到推荐」用例：

```ts
test('旧推荐 tab 并进智能流水线，未知值也回到 pipeline', () => {
  assert.equal(tabFromQuery('khunter'), 'khunter')
  assert.equal(tabFromQuery('recommend'), 'pipeline')
  assert.equal(tabFromQuery('nope'), 'pipeline')
  assert.equal(tabFromQuery(undefined), 'pipeline')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run（`frontend/`）: `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`

Expected: FAIL，`tabFromQuery('recommend')` 目前落到默认值之前会因为 `'recommend'` 不在 `ANALYSIS_TABS` 里而返回 `pipeline`。若现行实现已经返回 `pipeline`，这一条是绿的；仍然改函数，把别名写明，避免以后有人把默认值改回去时旧链接再次失效。若测试已绿，Step 3 仍要改路由和日期，不要跳过。

- [ ] **Step 3: Write minimal implementation**

```ts
export function tabFromQuery(v: unknown): AnalysisTab {
  if (v === 'recommend') return 'pipeline'
  return ANALYSIS_TABS.includes(v as AnalysisTab) ? (v as AnalysisTab) : 'pipeline'
}
```

`router.js`：

```js
{ path: '/daily-pick', name: 'dailyPick', redirect: { name: 'analysisCenter', query: { tab: 'pipeline' } } },
```

`SmartPipeline.vue` 的日期：

```ts
const tradeDate = ref<string | null>(null)
```

`n-date-picker` 继续用 `v-model:formatted-value="tradeDate"`。`null` 是未选择，不要用 `''`，空字符串会让日期组件抛 `Invalid time value`。请求时传 `tradeDate.value ?? ''`。首次结果带回 `result.tradeDate` 且当前是 `null` 时再写入。

页头加：

```vue
<n-button text size="small" @click="router.push({ name: 'researchRecommends' })">
  AI 推荐列表
</n-button>
```

`navigation.js` 里「股票推荐菜单项已收敛」那条注释改为：页面仍可达，入口在分析中心智能流水线页头。

- [ ] **Step 4: Run test to verify it passes**

Run（`frontend/`）: `node --import ./tests/register-ts-ext.mjs --test tests/analysis-center.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add frontend/src/components/analysis/recommend.ts frontend/src/router/router.js frontend/src/components/analysis/SmartPipeline.vue frontend/src/config/navigation.js frontend/tests/analysis-center.test.ts
git commit -m "fix: 每日选股旧链接进入智能流水线"
```

---

### Task 7: 混分前不要按原始分截断

**Files:**
- Modify: `backend/data/analysis/analysis_center_service.go`（`GetRecommendations` 的 `Limit(topN * 3)`）
- Test: `backend/data/analysis/analysis_center_service_test.go`

**Interfaces:**
- Consumes: 现有混分公式 `round2(score*(1-weight) + factorScore*weight)`。
- Produces: 同一信号日的观察先全部读出，混分排序后再切 `topN`。`topN<=0` 或 `topN>100` 仍回落 30。

- [ ] **Step 1: Write the failing test**

```go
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
```

`topN` 为 1 时，现行 `Limit(3)` 会在混分前丢掉 `sh600003`。测试文件补 `"fmt"` import。

- [ ] **Step 2: Run test to verify it fails**

Run: `go test ./backend/data/analysis/ -count=1 -run TestGetRecommendationsDoesNotDropLowScoreHighFactor`

Expected: FAIL，返回的是 `sh600000`（原始分 90），不是 `sh600003`。

- [ ] **Step 3: Write minimal implementation**

删掉 `Limit(topN * 3)`，保留 `Order("score DESC, code")` 只作为稳定读取顺序。混分后的 `sort.SliceStable` 和 `rows = rows[:topN]` 保持不动。一日的观察名单受狩猎阈值限制，先全读再截断不会把候选放大到全市场。

- [ ] **Step 4: Run test to verify it passes**

Run: `go test ./backend/data/analysis/ -count=1`

Expected: 该目录下全部测试 PASS。不要跑 `go test ./backend/data/`。

- [ ] **Step 5: Commit**

先向用户确认。同意后再执行：

```bash
git add backend/data/analysis/analysis_center_service.go backend/data/analysis/analysis_center_service_test.go
git commit -m "fix: 推荐混分前不再按原始分截断"
```

---

## 做完后的核对

计划实现完、且上面的测试都通过之后，用安装版再看一次，不在本计划里改安装目录的配置：

1. 打开分析中心，日期选择器先是空的，控制台没有 `Invalid time value`。
2. 选一个已有日 K 的交易日点「一键开始分析」。步骤按数据获取 → 候选筛选 → 观察落库 → 确认退出前进，当前步是高亮的那一个，不是前一个。
3. 对今天（日 K 未同步完）再跑一次。结束后能看到「确认跳过」原文，而不是只有「最近运行: 日期」，也不是绿色的「分析完成」。
4. 流水线还在跑时再点一次，提示正在运行，不会过几秒报分析完成。
5. 展开一行详情：涨幅是 `+2.5%` 这种一位小数，置信度是 `72/100` 这种写法，趋势对应信号日而不是今天的最新排列。
6. 点「预测」，完成后弹出结果；列表在没有落库因子时仍是「无因子」，不会把这次内存任务写成因子分。
7. 访问 `/daily-pick` 落到 `?tab=pipeline`。页头「AI 推荐列表」能打开 `/research/recommends`。

## 明确不做

- 不修改 `D:\_installers\go-stock\config\khunter_kronos.json`。因子关闭时步骤条不再假装有「Kronos评分 / AI预测」。
- 不把预测 K 线铺进 `StockLightweightKlineChart`。那张图继续画最新行情，标题写明这一点。
- 不改狩猎场「运行当日策略」的锁。2026-11-30 12:39 的连点已经被 `ErrPipelineRunning` 挡住。
