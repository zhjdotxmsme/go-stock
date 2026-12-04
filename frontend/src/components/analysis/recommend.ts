// 推荐视图纯函数：与服务端口径一致（后端 round2），便于单测。

export const ANALYSIS_TABS = ['pipeline', 'tracking', 'stats', 'khunter', 'workbench', 'kline'] as const
export type AnalysisTab = (typeof ANALYSIS_TABS)[number]

/** Kronos ChangePct 已是百分数，不再 ×100。 */
export function formatChangePct(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-'
  const sign = v > 0 ? '+' : ''
  return `${sign}${v.toFixed(1)}%`
}

/** Confidence 是 0~100 刻度。 */
export function formatConfidence(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-'
  return `${Math.round(v)}/100`
}

/** Weight 是小数，展示时转百分数。 */
export function formatWeight(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-'
  return `${(v * 100).toFixed(1)}%`
}

/** 混分：w<=0 或缺失时保持原分；保留 2 位小数（与 Go round2 一致）。 */
export function blendedScore(score: number, factorScore: number, weight: number): number {
  if (!weight || weight <= 0) return Math.round(score * 100) / 100
  return Math.round((score * (1 - weight) + factorScore * weight) * 100) / 100
}

export function tabFromQuery(v: unknown): AnalysisTab {
  if (v === 'recommend') return 'pipeline'
  return ANALYSIS_TABS.includes(v as AnalysisTab) ? (v as AnalysisTab) : 'pipeline'
}

export interface RecommendRow {
  code: string
  name: string
  signalDate: string
  status: string
  dataStatus: string
  rejectReason?: string
  score: number
  factorScore?: number
  factorWeight?: number
  blendedScore: number
  hasFactor: boolean
  degraded?: boolean
  degradedReason?: string
  hasForecast: boolean
  forecastDirection?: string
  forecastChangePct?: number
}

export type SubtitleInput = Pick<RecommendRow, 'hasFactor' | 'degraded' | 'degradedReason' | 'rejectReason'>

/** 行内副标题：降级原因 / 数据闸门原因，二者互斥取一个非空。 */
export function rowSubtitle(row: SubtitleInput): string {
  if (row.hasFactor) return ''
  if (row.degraded) return row.degradedReason || '预测降级'
  return row.rejectReason || ''
}

/** 异常 → 可读文案。Wails 绑定抛出的值类型不确定，按 unknown 收窄。 */
export function errText(e: unknown): string {
  if (e instanceof Error) return e.message || e.name
  if (typeof e === 'string') return e
  if (e && typeof e === 'object' && 'message' in e) {
    const m = e.message
    if (typeof m === 'string' && m) return m
  }
  return '未知错误'
}

/** 门面状态：与后端 AnalysisCenterStatus 对齐（未启动时可选字段缺失）。 */
export interface AnalysisCenterStatus {
  kronosStatus: 'disabled' | 'offline' | 'loading' | 'online'
  pendingObservations: number
  factorEnabled: boolean
}

/** Kronos 状态徽标类型：仅 online 为 success。 */
export function kronosTagType(status: AnalysisCenterStatus | null): 'success' | 'warning' | 'default' {
  if (!status) return 'default'
  return status.kronosStatus === 'online' ? 'success' : 'warning'
}

export type StatusTagType = 'success' | 'warning' | 'default' | 'error'
export interface StatusTag { type: StatusTagType; label: string }

/** 推荐统计分析（GetRecommendStats 返回结构）。 */
export interface RecommendDailyStat {
  signalDate: string
  total: number
  confirmed: number
  avgScore: number
}

export interface RecommendCodeStat {
  code: string
  name: string
  count: number
  lastDate: string
  confirmed: number
  bestScore: number
}

export interface RecommendStats {
  total: number
  avgScore: number
  byStatus: Record<string, number>
  factorCount: number
  factorDegraded: number
  avgFactorScore: number
  daily: RecommendDailyStat[]
  topCodes: RecommendCodeStat[]
}

/** 观察状态：后端实际输出中文状态；兼容旧英文 pending/confirmed/expired。 */
export function observationStatusView(status: string | null | undefined): StatusTag {
  const map: Record<string, StatusTag> = {
    '观察中': { type: 'warning', label: '观察中' },
    pending: { type: 'warning', label: '观察中' },
    '已确认': { type: 'success', label: '已确认' },
    confirmed: { type: 'success', label: '已确认' },
    '已过期': { type: 'default', label: '已过期' },
    expired: { type: 'default', label: '已过期' },
  }
  const key = status ?? ''
  return map[key] ?? { type: 'default', label: key || '-' }
}

// ===== 智能流水线类型 =====

/** 流水线步骤定义 */
export interface PipelineStep {
  key: string
  label: string
  description: string
}

/** 流水线运行状态 */
export interface PipelineStatus {
  running: boolean
  step: string
  message: string
  error?: string
  warning?: string
  kronosBusy?: boolean
}

/** Naive UI n-steps 的 current 从 1 起。完成态用步骤数，让最后一步也处于 finish。 */
export function stepIndex(step: string, keys: string[], running: boolean): number {
  if (!running && step === 'done') return keys.length
  const idx = keys.indexOf(step)
  if (idx < 0) return 0
  return idx + 1
}

/** K线数据点 */
export interface PipelineKlineBar {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

/** AI预测摘要 */
export interface PipelineForecast {
  direction: string
  changePct: number
  predEnd: number
  predHigh: number
  predLow: number
  confidence: number
  predLen: number
}

/** 技术面详情 */
export interface PipelineTechDetail {
  trend: string
  volume: string
  position: string
  momentum: string
  sections?: Array<{ title: string; text: string }>
}

/** 因子面详情 */
export interface PipelineFactorDetail {
  factorScore: number
  weight: number
  contribution: number
  rank?: number
  total?: number
  degradedReason?: string
}

/** AI面详情 */
export interface PipelineAIDetail {
  forecast?: PipelineForecast
  factorScore: number
  degraded?: boolean
  degradedReason?: string
}

/** 行内展开详情（懒加载） */
export interface PipelineDetail {
  code: string
  name?: string
  tech?: PipelineTechDetail
  factor?: PipelineFactorDetail
  ai?: PipelineAIDetail
  klineBars?: PipelineKlineBar[]
}

/** 流水线完整结果 */
export interface PipelineResult {
  tradeDate: string
  steps: PipelineStep[]
  rows: RecommendRow[]
  status: PipelineStatus
}

/** 推荐跟踪：推荐后单日对比明细 */
export interface RecommendTrackingDay {
  date: string
  close: number
  /** (close/买入参考价-1)*100 */
  pctBuy: number
  /** (close/卖出参考价-1)*100 */
  pctSell: number
}

/** 推荐跟踪行：推荐买/卖参考价 vs 后续日线实绩（读时计算，无新表） */
export interface RecommendTrackingRow {
  code: string
  name: string
  signalDate: string
  status: string
  score: number
  /** 推荐买入参考价 = 观察的 TriggerPrice（信号日最高价，触及即确认买入） */
  buyRef: number
  /** 推荐卖出参考价 = 观察的 SignalLow（失效价，跌破=止损离场） */
  sellRef: number
  /** 已确认实际成交价（无确认=0） */
  entryActual: number
  /** 已确认实际止损价（无确认=0） */
  stopActual: number
  enterDate?: string
  latestDate?: string
  latestClose: number
  /** 最新收盘相对买入参考价的涨跌幅 % */
  latestPctBuy: number
  maxHigh: number
  minLow: number
  maxPctBuy: number
  minPctBuy: number
  touchedBuy: boolean
  brokeSell: boolean
  touchedBuyDate?: string
  brokeSellDate?: string
  trackedDays: number
  days: RecommendTrackingDay[]
}
