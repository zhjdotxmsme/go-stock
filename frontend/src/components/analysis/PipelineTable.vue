<template>
  <n-data-table
    :columns="columns"
    :data="rows"
    :loading="loading"
    size="small"
    :row-key="rowKey"
    :expanded-row-keys="expandedKeys"
    @update:expanded-row-keys="onExpand"
  />
</template>

<script setup lang="ts">
import { h, ref, watch } from 'vue'
import { NButton, NTag, NText, NTooltip } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import PipelineDetail from './PipelineDetail.vue'
import { formatChangePct, rowSubtitle, type RecommendRow } from './recommend'

const props = defineProps<{
  rows: RecommendRow[]
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'predict', row: RecommendRow): void
}>()

const expandedKeys = ref<string[]>([])

// 数据变化时清空展开状态
watch(() => props.rows, () => {
  expandedKeys.value = []
})

function rowKey(row: RecommendRow): string {
  return `${row.code}|${row.signalDate}`
}

function onExpand(keys: string[]) {
  expandedKeys.value = keys
}

const columns: DataTableColumns<RecommendRow> = [
  {
    type: 'expand',
    expandable: () => true,
    renderExpand: (row) => h(PipelineDetail, {
      code: row.code,
      signalDate: row.signalDate,
    }),
  },
  { title: '代码', key: 'code', width: 96 },
  { title: '名称', key: 'name', width: 100 },
  { title: '信号日', key: 'signalDate', width: 110 },
  {
    title: '综合评分',
    key: 'blendedScore',
    width: 90,
    sorter: (a, b) => a.blendedScore - b.blendedScore,
    render(row) {
      return h('span', { style: 'font-weight:600' }, row.blendedScore.toFixed(2))
    },
  },
  {
    title: 'Kronos',
    key: 'factor',
    width: 110,
    render(row) {
      if (row.degraded) {
        return h(NTag, { size: 'small', type: 'warning' }, { default: () => '降级' })
      }
      if (row.hasFactor) {
        return h(NText, { depth: 3, style: 'font-size:12px' }, {
          default: () => `${row.factorScore?.toFixed(2)} × ${row.factorWeight?.toFixed(2)}`,
        })
      }
      return h(NText, { depth: 3 }, { default: () => '无因子' })
    },
  },
  {
    title: 'AI预测',
    key: 'aiPred',
    width: 90,
    render(row) {
      if (row.hasForecast) {
        return h(NText, { depth: 3 }, { default: () => formatChangePct(row.forecastChangePct) })
      }
      return h(NText, { depth: 3 }, { default: () => '—' })
    },
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
    render(row) {
      const map: Record<string, { type: 'success' | 'warning' | 'default' | 'error'; label: string }> = {
        pending: { type: 'warning', label: '观察中' },
        confirmed: { type: 'success', label: '已确认' },
        expired: { type: 'default', label: '已过期' },
        rejected: { type: 'error', label: '已拒绝' },
        观察中: { type: 'warning', label: '观察中' },
        已确认: { type: 'success', label: '已确认' },
        已过期: { type: 'default', label: '已过期' },
        已拒绝: { type: 'error', label: '已拒绝' },
      }
      const cfg = map[row.status] || { type: 'default' as const, label: row.status }
      return h(NTag, { size: 'small', type: cfg.type }, { default: () => cfg.label })
    },
  },
  {
    title: '说明',
    key: 'subtitle',
    minWidth: 140,
    render(row) {
      const sub = rowSubtitle(row)
      if (!sub) return ''
      return h(NText, { depth: 3, style: 'font-size:12px' }, { default: () => sub })
    },
  },
  {
    title: '操作',
    key: 'actions',
    width: 90,
    render(row) {
      return h(NTooltip, null, {
        default: () => '触发 AI 预测',
        trigger: () => h(NButton, {
          size: 'tiny',
          secondary: true,
          onClick: () => emit('predict', row),
        }, { default: () => '预测' }),
      })
    },
  },
]
</script>
