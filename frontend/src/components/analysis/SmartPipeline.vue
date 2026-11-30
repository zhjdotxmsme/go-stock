<template>
  <div>
    <!-- 顶部工具栏 -->
    <n-space align="center" style="margin-bottom: 12px; flex-wrap: wrap">
      <n-date-picker
        v-model:formatted-value="tradeDate"
        type="date"
        format="yyyy-MM-dd"
        placeholder="选择日期"
        size="small"
        style="width: 140px"
        @update:formatted-value="onDateChange"
      />
      <n-button
        type="primary"
        size="small"
        :loading="running"
        :disabled="running"
        @click="startPipeline"
      >
        {{ running ? '分析中...' : '一键开始分析' }}
      </n-button>
      <n-button size="small" :loading="loading" @click="refresh">刷新</n-button>
      <n-button text size="small" @click="router.push({ name: 'researchRecommends' })">
        AI 推荐列表
      </n-button>
      <n-tag v-if="status?.running" size="small" type="info">运行中</n-tag>
      <n-tag v-else-if="status?.error" size="small" type="error">失败</n-tag>
      <n-tag v-else-if="status?.message" size="small" type="default">
        {{ status.message }}
      </n-tag>
    </n-space>

    <!-- 步骤条 -->
    <n-steps
      :current="currentStepIndex"
      size="small"
      style="margin-bottom: 16px"
      :status="stepStatus"
    >
      <n-step
        v-for="step in steps"
        :key="step.key"
        :title="step.label"
        :description="step.description"
      />
    </n-steps>

    <n-tag v-if="running && status?.kronosBusy" size="small" type="info" style="margin-bottom: 12px">
      Kronos 因子计算中
    </n-tag>

    <n-alert v-if="status?.warning" type="warning" :bordered="false" style="margin-bottom: 12px">
      {{ status.warning }}
    </n-alert>

    <!-- 错误提示 -->
    <n-alert v-if="status?.error" type="error" :bordered="false" style="margin-bottom: 12px">
      {{ status.error }}
    </n-alert>

    <!-- 结果表格 -->
    <PipelineTable
      :rows="rows"
      :loading="loading"
      @predict="onPredict"
    />

    <!-- 预测结果弹窗 -->
    <n-modal v-model:show="showForecastModal" preset="card" :title="forecastTitle" style="width: 480px">
      <n-spin :show="forecastLoading">
        <n-alert v-if="forecastError" type="error" :bordered="false">{{ forecastError }}</n-alert>
        <template v-else-if="forecast">
          <div class="forecast-summary">
            <div
              class="forecast-direction"
              :class="forecast.direction === 'up' ? 'dir-up' : forecast.direction === 'down' ? 'dir-down' : 'dir-flat'"
            >
              {{ forecastDirectionLabel(forecast.direction) }}
              {{ formatChangePct(forecast.changePct) }}
            </div>
            <div class="forecast-grid">
              <div class="fg-row"><span>预测期末</span><span>{{ forecast.predEnd?.toFixed(2) }}</span></div>
              <div class="fg-row"><span>区间</span><span>{{ forecast.predLow?.toFixed(2) }} ~ {{ forecast.predHigh?.toFixed(2) }}</span></div>
              <div class="fg-row"><span>置信度</span><span>{{ formatConfidence(forecast.confidence) }}</span></div>
              <div class="fg-row"><span>预测天数</span><span>{{ forecast.predLen }} 天</span></div>
            </div>
          </div>
          <n-divider style="margin: 12px 0" />
          <div class="forecast-bars">
            <div class="bars-title">预测 K 线（{{ forecastBars.length }} 根）</div>
            <div class="bars-list">
              <div v-for="bar in forecastBars" :key="bar.date" class="bar-row">
                <span class="bar-date">{{ bar.date }}</span>
                <span class="bar-ohlc">O:{{ bar.open?.toFixed(2) }} H:{{ bar.high?.toFixed(2) }} L:{{ bar.low?.toFixed(2) }} C:{{ bar.close?.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </template>
      </n-spin>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  NAlert, NButton, NDatePicker, NDivider, NModal, NSpace, NSpin, NStep, NSteps, NTag, useMessage,
} from 'naive-ui'
import PipelineTable from './PipelineTable.vue'
import {
  fetchPipelineResult, fetchPipelineStatus, runPipeline, submitPredictJob, fetchPredictJob,
} from '../../api/analysisCenter'
import {
  errText, formatChangePct, formatConfidence, stepIndex,
  type PipelineResult, type PipelineStatus, type PipelineStep, type RecommendRow,
} from './recommend'
import type { data } from '../../../wailsjs/go/models'

const message = useMessage()
const router = useRouter()

// ===== 状态 =====
const tradeDate = ref<string | null>(null)
const rows = ref<RecommendRow[]>([])
const steps = ref<PipelineStep[]>([])
const status = ref<PipelineStatus | null>(null)
const loading = ref(false)
const running = computed(() => status.value?.running ?? false)

// 轮询定时器
let pollTimer: number | null = null
let predictPollTimer: number | null = null
const POLL_INTERVAL = 2000

// 预测结果弹窗
const showForecastModal = ref(false)
const forecastLoading = ref(false)
const forecastError = ref('')
const forecast = ref<data.KronosForecast | null>(null)
const forecastBars = ref<data.KronosBar[]>([])
const forecastTitle = ref('')

// ===== 计算属性 =====
const currentStepIndex = computed(() =>
  stepIndex(status.value?.step ?? '', steps.value.map(s => s.key), running.value),
)

const stepStatus = computed<'process' | 'finish' | 'error'>(() => {
  if (status.value?.error) return 'error'
  if (status.value?.running) return 'process'
  return 'finish'
})

// ===== 方法 =====
async function refresh() {
  loading.value = true
  try {
    const result: PipelineResult = await fetchPipelineResult(tradeDate.value ?? '', 30)
    rows.value = result.rows
    steps.value = result.steps
    status.value = result.status
    if (result.tradeDate && tradeDate.value === null) {
      tradeDate.value = result.tradeDate
    }
  } catch (e: unknown) {
    message.error(`加载失败:${errText(e)}`)
  } finally {
    loading.value = false
  }
}

function forecastDirectionLabel(dir: string | undefined): string {
  if (dir === 'up') return '上涨'
  if (dir === 'down') return '下跌'
  return '持平'
}

async function startPipeline() {
  try {
    const prev = status.value
    status.value = {
      running: true,
      step: prev?.step ?? '',
      message: prev?.message ?? '',
      warning: prev?.warning,
      kronosBusy: prev?.kronosBusy,
    }
    await runPipeline(tradeDate.value ?? '')
    message.success('流水线已启动')
    startPolling()
  } catch (e: unknown) {
    if (status.value) {
      status.value.running = false
    }
    message.error(`启动失败:${errText(e)}`)
  }
}

function onDateChange() {
  refresh()
}

async function onPredict(row: RecommendRow) {
  try {
    const job = await submitPredictJob(row.code, 5, row.signalDate)
    message.info(`预测任务已提交:${row.code}`)
    pollPredictJob(job.id, row.code)
  } catch (e: unknown) {
    message.error(`提交失败:${errText(e)}`)
  }
}

function stopPredictPoll() {
  if (predictPollTimer !== null) {
    window.clearTimeout(predictPollTimer)
    predictPollTimer = null
  }
}

async function pollPredictJob(id: string, code: string) {
  try {
    const job = await fetchPredictJob(id)
    if (job.status === 'done') {
      stopPredictPoll()
      message.success(`${code} 预测完成`)
      if (job.resultJson) {
        try {
          const parsed: data.KronosPrediction = JSON.parse(job.resultJson)
          if (!parsed.summary) {
            message.warning('预测结果无法显示')
            return
          }
          forecastTitle.value = `${code} 预测结果`
          showForecastModal.value = true
          forecastLoading.value = false
          forecastError.value = ''
          forecast.value = parsed.summary
          forecastBars.value = parsed.bars || []
        } catch {
          message.warning('预测结果无法显示')
        }
      }
      return
    }
    if (job.status === 'failed') {
      stopPredictPoll()
      message.error(`${code} 预测失败:${job.err || '未知错误'}`)
      return
    }
  } catch (e: unknown) {
    stopPredictPoll()
    message.error(`预测任务已失效:${errText(e)}`)
    return
  }
  predictPollTimer = window.setTimeout(() => pollPredictJob(id, code), POLL_INTERVAL)
}

// ===== 流水线状态轮询 =====
function startPolling() {
  stopPolling()
  pollTimer = window.setTimeout(async function tick() {
    try {
      const s = await fetchPipelineStatus()
      status.value = s
      if (s.running) {
        pollTimer = window.setTimeout(tick, POLL_INTERVAL)
      } else {
        await refresh()
        if (s.error) {
          message.error(`流水线失败:${s.error}`)
        } else if (s.warning) {
          message.warning(s.warning)
        } else {
          message.success('分析完成')
        }
      }
    } catch {
      pollTimer = window.setTimeout(tick, POLL_INTERVAL)
    }
  }, POLL_INTERVAL)
}

function stopPolling() {
  if (pollTimer !== null) {
    window.clearTimeout(pollTimer)
    pollTimer = null
  }
}

// ===== 生命周期 =====
onMounted(async () => {
  await refresh()
  if (status.value?.running) {
    startPolling()
  }
})

onUnmounted(() => {
  stopPolling()
  stopPredictPoll()
})
</script>

<style scoped>
.forecast-summary {
  text-align: center;
}
.forecast-direction {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 12px;
}
.dir-up { color: #ef5350; }
.dir-down { color: #26a69a; }
.dir-flat { color: var(--muted, #888); }
.forecast-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.fg-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--muted, #666);
}
.forecast-bars {
  margin-top: 8px;
}
.bars-title {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 6px;
}
.bars-list {
  max-height: 200px;
  overflow-y: auto;
}
.bar-row {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  padding: 2px 0;
  border-bottom: 1px solid var(--border, #eee);
}
.bar-date {
  color: var(--muted, #999);
}
.bar-ohlc {
  font-family: monospace;
}
</style>