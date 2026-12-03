# 分析中心推荐跟踪 设计记录（2026-12-03）

## 需求

分析中心筛选出的推荐股（khunter_observations）没有跟踪功能：把推荐的买入/卖出
价格与推荐日之后的日线做对比，算出涨跌幅比例。

## 口径（用户已确认）

- 买入参考价 = `KhunterObservation.TriggerPrice`（信号日最高价 H，T+1~T+3 触及
  即确认买入）
- 卖出参考价 = `KhunterObservation.SignalLow`（信号日最低价 L，失效价下界）。
  系统没有止盈目标价，退出由保护价状态机（exit.go EvaluateExitDay）驱动，
  统一用失效价做对比基准（盘中跌破=止损离场）
- 日线：kline_bars 前复权口径（`QueryKLinesPreferAdjusted`），与 TriggerPrice/
  SignalLow 同口径，涨跌幅可直接比
- 已确认的行附带狩猎池实际值：`khunter_hunting` 按 (code, signal_date) 唯一，
  取 EntryPrice / InitialStopPrice / EnterDate
- 跟踪窗口（逐日明细）默认 10 根；汇总指标（期间最高/最低、最新收盘）基于
  推荐后的全部日线，不被明细窗口截断

## 方案

A（采纳）：**读时计算**。`AnalysisCenterService.GetRecommendTracking(tradeDate,
days)` 每次从 observations + kline_bars + hunting 现算，无新表、无 cron。
几十只 × 一年日线是毫秒级 SQLite 查询。
B（否决）：每日快照表 + cron——数据可从 bars 随时重算，冗余。

## 改动面

| 文件 | 内容 |
|---|---|
| `backend/data/analysis/recommend_tracking.go` | 新增：`RecommendTrackingRow/Day`、`GetRecommendTracking`、`recommendTrackingBars`（明细前 days 根 + 全量 span）、`pctVsRef` |
| `backend/handler/analysis_center_handler.go` | `GetRecommendTracking(tradeDate, days)` 绑定 |
| `frontend/wailsjs/go/handler/AnalysisCenterHandler.{js,d.ts}` | 手工补绑定（规则 4） |
| `frontend/wailsjs/go/models.ts` | 手工补 `analysis.RecommendTrackingRow/Day` 类 |
| `frontend/src/api/analysisCenter.ts` | `fetchRecommendTracking` 封装 |
| `frontend/src/components/analysis/recommend.ts` | `ANALYSIS_TABS` 加 `tracking`；`RecommendTrackingRow/Day` 类型 |
| `frontend/src/components/analysis/RecommendTrackingView.vue` | 新页签：汇总表（买/卖参考价、最新收盘、相对买入涨跌%、期间最高/最低、触及买点/破失效、实际成交/止损）+ 行内展开逐日明细 |
| `frontend/src/components/analysis/AnalysisCenter.vue` | 智能流水线后插入「推荐跟踪」页签 |
| `backend/data/analysis/recommend_tracking_test.go` | 涨跌幅口径、触及/破位与日期、明细窗口截断、无日线停牌、已确认实际价、空批次、无 DB |

## 边界

- 推荐后无日线（长期停牌/批次过新）：TrackedDays=0、明细空、前端显示"推荐后暂无日线"
- TriggerPrice/SignalLow ≤ 0（脏数据）：pctVsRef 返回 0，触及/破位判定不置位
- 狩猎池读取失败：不阻断主视图，实际价留空
- 明细窗口 days 钳位 1..60，默认 10
