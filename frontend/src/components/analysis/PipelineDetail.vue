<template>
  <div class="pipeline-detail">
    <!-- 加载中 -->
    <n-spin v-if="loading" size="small" style="padding: 24px" />

    <!-- 错误 -->
    <n-alert v-else-if="error" type="error" :bordered="false" style="margin: 8px 0">
      {{ error }}
    </n-alert>

    <!-- 详情内容 -->
    <template v-else-if="detail">
      <!-- 三列：技术面 | 因子面 | AI面 -->
      <n-grid :cols="3" :x-gap="12" :y-gap="12" style="margin-bottom: 12px">
        <!-- 技术面 -->
        <n-grid-item>
          <n-card size="small" title="技术面" :bordered="false" class="detail-card">
            <n-descriptions :column="1" size="small" label-placement="left">
              <n-descriptions-item label="趋势">
                <n-tag size="small" :type="tagType(detail.tech?.trend)">
                  {{ detail.tech?.trend || '-' }}
                </n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="量能">
                {{ detail.tech?.volume || '-' }}
              </n-descriptions-item>
              <n-descriptions-item label="位置">
                {{ detail.tech?.position || '-' }}
              </n-descriptions-item>
              <n-descriptions-item label="动量">
                {{ detail.tech?.momentum || '-' }}
              </n-descriptions-item>
            </n-descriptions>
            <!-- 技术细节 sections -->
            <div v-if="detail.tech?.sections?.length" class="tech-sections">
              <div v-for="(sec, i) in detail.tech.sections" :key="i" class="tech-section">
                <div class="tech-section-title">{{ sec.title }}</div>
                <div class="tech-section-text">{{ sec.text }}</div>
              </div>
            </div>
          </n-card>
        </n-grid-item>

        <!-- 因子面 -->
        <n-grid-item>
          <n-card size="small" title="Kronos 因子" :bordered="false" class="detail-card">
            <template v-if="detail.factor">
              <n-descriptions :column="1" size="small" label-placement="left">
                <n-descriptions-item label="因子得分">
                  <span class="score-value">{{ fmtScore(detail.factor.factorScore) }}</span>
                </n-descriptions-item>
                <n-descriptions-item label="权重">
                  {{ formatWeight(detail.factor.weight) }}
                </n-descriptions-item>
                <n-descriptions-item label="混分贡献">
                  <span class="contrib-value">{{ fmtScore(detail.factor.contribution) }}</span>
                </n-descriptions-item>
                <n-descriptions-item v-if="detail.factor.rank && detail.factor.total" label="排名">
                  {{ detail.factor.rank }} / {{ detail.factor.total }}
                </n-descriptions-item>
              </n-descriptions>
              <n-alert
                v-if="detail.factor.degradedReason"
                type="warning"
                :bordered="false"
                size="small"
                style="margin-top: 8px"
              >
                {{ detail.factor.degradedReason }}
              </n-alert>
            </template>
            <n-empty v-else description="无因子数据" size="small" />
          </n-card>
        </n-grid-item>

        <!-- AI面 -->
        <n-grid-item>
          <n-card size="small" title="AI 预测" :bordered="false" class="detail-card">
            <template v-if="aiDegraded">
              <n-alert type="warning" :bordered="false" size="small">
                {{ aiDegradedMessage }}
              </n-alert>
            </template>
            <template v-else-if="detail.ai?.forecast">
              <n-descriptions :column="1" size="small" label-placement="left">
                <n-descriptions-item label="方向">
                  <n-tag
                    size="small"
                    :type="detail.ai.forecast.direction === 'up' ? 'success' : detail.ai.forecast.direction === 'down' ? 'error' : 'default'"
                  >
                    {{
                      detail.ai.forecast.direction === 'up'
                        ? '↑ 上涨'
                        : detail.ai.forecast.direction === 'down'
                          ? '↓ 下跌'
                          : '持平'
                    }}
                  </n-tag>
                </n-descriptions-item>
                <n-descriptions-item label="预测涨幅">
                  <span :class="detail.ai.forecast.changePct >= 0 ? 'up-text' : 'down-text'">
                    {{ formatChangePct(detail.ai.forecast.changePct) }}
                  </span>
                </n-descriptions-item>
                <n-descriptions-item label="置信度">
                  {{ formatConfidence(detail.ai.forecast.confidence) }}
                </n-descriptions-item>
                <n-descriptions-item label="预测区间">
                  {{ fmtPrice(detail.ai.forecast.predLow) }} ~ {{ fmtPrice(detail.ai.forecast.predHigh) }}
                </n-descriptions-item>
                <n-descriptions-item label="预测天数">
                  {{ detail.ai.forecast.predLen }} 天
                </n-descriptions-item>
              </n-descriptions>
            </template>
            <n-empty v-else description="暂无 AI 预测" size="small" />
          </n-card>
        </n-grid-item>
      </n-grid>

      <!-- 最新行情 -->
      <n-card size="small" title="最新行情" :bordered="false" class="kline-card">
        <StockLightweightKlineChart
          :code="detail.code"
          :stock-name="detail.name || ''"
          :chart-height="280"
          :hide-toolbar="true"
          :realtime-interval-ms="0"
        />
      </n-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  NAlert, NCard, NDescriptions, NDescriptionsItem, NEmpty, NGrid, NGridItem,
  NSpin, NTag,
} from 'naive-ui'
import StockLightweightKlineChart from '../StockLightweightKlineChart.vue'
import { fetchPipelineDetail } from '../../api/analysisCenter'
import {
  errText, formatChangePct, formatConfidence, formatWeight,
  type PipelineDetail,
} from './recommend'

const props = defineProps<{
  code: string
  signalDate: string
}>()

const detail = ref<PipelineDetail | null>(null)
const loading = ref(false)
const error = ref('')

const aiDegraded = computed(() =>
  Boolean(detail.value?.ai?.degraded || detail.value?.factor?.degradedReason),
)

const aiDegradedMessage = computed(() =>
  detail.value?.ai?.degradedReason
    || detail.value?.factor?.degradedReason
    || '预测降级',
)

// 懒加载：code/signalDate 变化时重新获取
watch(() => [props.code, props.signalDate], async ([code, date]) => {
  if (!code || !date) return
  loading.value = true
  error.value = ''
  detail.value = null
  try {
    detail.value = await fetchPipelineDetail(code, date)
  } catch (e: unknown) {
    error.value = errText(e)
  } finally {
    loading.value = false
  }
}, { immediate: true })

function fmtScore(v: number | undefined): string {
  if (v == null) return '-'
  return v.toFixed(2)
}

function fmtPrice(v: number | undefined): string {
  if (v == null) return '-'
  return v.toFixed(2)
}

function tagType(trend: string | undefined): 'success' | 'warning' | 'error' | 'default' {
  if (!trend) return 'default'
  if (trend.includes('多头') || trend.includes('上涨') || trend.includes('上升')) return 'success'
  if (trend.includes('空头') || trend.includes('下跌') || trend.includes('下降')) return 'error'
  return 'warning'
}
</script>

<style scoped>
.pipeline-detail {
  padding: 8px 0;
}

.detail-card {
  background: var(--n-color-embedded);
  border-radius: 8px;
}

.kline-card {
  background: var(--n-color-embedded);
  border-radius: 8px;
}

.tech-sections {
  margin-top: 8px;
  border-top: 1px solid var(--n-border-color);
  padding-top: 8px;
}

.tech-section {
  margin-bottom: 6px;
}

.tech-section-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--n-text-color-2);
  margin-bottom: 2px;
}

.tech-section-text {
  font-size: 12px;
  color: var(--n-text-color-3);
  line-height: 1.5;
}

.score-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--n-text-color);
}

.contrib-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--n-primary-color);
}

.up-text {
  color: #e04040;
  font-weight: 600;
}

.down-text {
  color: #40a040;
  font-weight: 600;
}
</style>
