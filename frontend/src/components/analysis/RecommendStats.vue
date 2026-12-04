<template>
  <div>
    <n-space align="center" style="margin-bottom: 8px">
      <n-text>推荐统计分析（跨批次聚合，不含行情回测）</n-text>
      <n-button size="small" :loading="loading" @click="refresh">刷新</n-button>
    </n-space>
    <n-alert v-if="loadError" type="error" :bordered="false" style="margin-bottom: 8px">{{ loadError }}</n-alert>

    <template v-if="stats">
      <n-grid :cols="6" :x-gap="12" :y-gap="12" style="margin-bottom: 12px">
        <n-gi v-for="m in overviewCards" :key="m.label">
          <n-statistic :label="m.label" :tabular-nums="true">{{ m.value }}</n-statistic>
        </n-gi>
      </n-grid>

      <n-grid :cols="2" :x-gap="16" :y-gap="16">
        <n-gi :span="12">
          <n-card title="近 30 天批次" size="small">
            <n-data-table :columns="dailyColumns" :data="stats.daily" size="small" :max-height="320" />
          </n-card>
        </n-gi>
        <n-gi :span="12">
          <n-card title="高频标的 Top10" size="small">
            <n-data-table :columns="topColumns" :data="stats.topCodes" size="small" :max-height="320" />
          </n-card>
        </n-gi>
      </n-grid>
    </template>
    <n-empty v-else-if="!loading" description="暂无统计" style="padding: 24px" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { NTag, NText } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { fetchRecommendStats } from '../../api/analysisCenter'
import { errText, type RecommendStats } from './recommend'

const stats = ref<RecommendStats | null>(null)
const loading = ref(false)
const loadError = ref('')

const overviewCards = computed(() => {
  const by = stats.value?.byStatus ?? {}
  return [
    { label: '总推荐', value: stats.value?.total ?? 0 },
    { label: '观察中', value: by['观察中'] ?? 0 },
    { label: '已确认', value: by['已确认'] ?? 0 },
    { label: '已过期', value: by['已过期'] ?? 0 },
    { label: '已拒绝', value: by['已拒绝'] ?? 0 },
    { label: '平均分', value: stats.value?.avgScore ?? 0 },
  ]
})

const dailyColumns: DataTableColumns<any> = [
  { title: '信号日', key: 'signalDate', width: 110 },
  { title: '推荐数', key: 'total', width: 80 },
  { title: '已确认', key: 'confirmed', width: 80 },
  {
    title: '平均分', key: 'avgScore', width: 90,
    render: (row) => h(NText, null, { default: () => row.avgScore.toFixed(1) }),
  },
  {
    title: '确认率', key: 'rate', width: 90,
    render: (row) => {
      const pct = row.total > 0 ? Math.round((row.confirmed / row.total) * 100) : 0
      return h(NTag, { size: 'tiny', type: pct >= 50 ? 'success' : 'default' }, { default: () => `${pct}%` })
    },
  },
]

const topColumns: DataTableColumns<any> = [
  { title: '代码', key: 'code', width: 96 },
  { title: '名称', key: 'name', width: 90 },
  { title: '出现次数', key: 'count', width: 90 },
  { title: '最近信号日', key: 'lastDate', width: 110 },
  { title: '确认次数', key: 'confirmed', width: 90 },
  {
    title: '最高分', key: 'bestScore', width: 80,
    render: (row) => h(NText, null, { default: () => row.bestScore.toFixed(0) }),
  },
]

async function refresh() {
  loading.value = true
  loadError.value = ''
  try {
    stats.value = await fetchRecommendStats()
  } catch (e: unknown) {
    loadError.value = `加载失败：${errText(e)}`
  } finally {
    loading.value = false
  }
}

onMounted(refresh)
</script>
