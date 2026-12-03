<template>
  <div>
    <n-space align="center" style="margin-bottom: 8px">
      <n-text>推荐跟踪：买入参考=触发价（信号日最高，触及确认），卖出参考=失效价（信号日最低，跌破离场）</n-text>
      <n-date-picker
        v-model:formatted-value="tradeDate"
        value-format="yyyy-MM-dd"
        type="date"
        size="small"
        clearable
        placeholder="默认最新观察批次"
        style="width: 160px"
        @update:formatted-value="refresh"
      />
      <n-button size="small" :loading="loading" @click="refresh">刷新</n-button>
      <n-tag size="small" type="info">{{ rows.length }} 只</n-tag>
    </n-space>
    <n-alert v-if="loadError" type="error" :bordered="false" style="margin-bottom: 8px">{{ loadError }}</n-alert>
    <n-data-table
      :columns="columns"
      :data="rows"
      :loading="loading"
      :row-key="(r: RecommendTrackingRow) => r.code"
      size="small"
    />
  </div>
</template>

<script setup lang="ts">
import { h, onMounted, ref } from 'vue'
import { NAlert, NButton, NDataTable, NDatePicker, NSpace, NTag, NText, type DataTableColumns } from 'naive-ui'
import { fetchRecommendTracking } from '../../api/analysisCenter'
import { formatChangePct, observationStatusView, errText, type RecommendTrackingRow } from './recommend'

const rows = ref<RecommendTrackingRow[]>([])
const tradeDate = ref<string | null>(null)
const loading = ref(false)
const loadError = ref('')

const UP = '#ef5350'
const DOWN = '#26a69a'

function pctColor(v: number): string {
  if (v > 0) return UP
  if (v < 0) return DOWN
  return ''
}

function fmtPrice(v: number | null | undefined): string {
  if (v == null || v <= 0 || Number.isNaN(v)) return '-'
  return v.toFixed(2)
}

function boolTag(v: boolean, yesType: 'success' | 'error', yesLabel: string, date?: string) {
  if (!v) return h('span', { style: 'color: var(--muted)' }, '否')
  const children = [yesLabel]
  if (date) children.push(` ${date}`)
  return h(NTag, { size: 'small', type: yesType, bordered: false }, { default: () => children.join('') })
}

function pctCell(v: number) {
  return h('span', { style: `color: ${pctColor(v)}` }, formatChangePct(v))
}

const dayColumns: DataTableColumns<RecommendTrackingRow['days'][number]> = [
  { title: '日期', key: 'date', width: 100 },
  { title: '收盘', key: 'close', width: 80, render: (d) => fmtPrice(d.close) },
  { title: '相对买入价', key: 'pctBuy', width: 100, render: (d) => pctCell(d.pctBuy) },
  { title: '相对失效价', key: 'pctSell', width: 100, render: (d) => pctCell(d.pctSell) },
]

const columns: DataTableColumns<RecommendTrackingRow> = [
  {
    type: 'expand',
    renderExpand: (row) => {
      if (!row.days?.length) {
        return h('span', { style: 'color: var(--muted)' }, '推荐后暂无日线（停牌或批次过新）')
      }
      return h(NDataTable, {
        columns: dayColumns,
        data: row.days,
        size: 'small',
        bordered: false,
        pagination: false,
      })
    },
  },
  { title: '代码', key: 'code', width: 90 },
  { title: '名称', key: 'name', width: 90 },
  {
    title: '状态',
    key: 'status',
    width: 80,
    render: (row) => {
      const tag = observationStatusView(row.status)
      return h(NTag, { size: 'small', type: tag.type, bordered: false }, { default: () => tag.label })
    },
  },
  { title: '评分', key: 'score', width: 70, render: (r) => r.score.toFixed(0) },
  { title: '买入参考', key: 'buyRef', width: 90, render: (r) => fmtPrice(r.buyRef) },
  { title: '卖出参考', key: 'sellRef', width: 90, render: (r) => fmtPrice(r.sellRef) },
  {
    title: '最新收盘',
    key: 'latestClose',
    width: 100,
    render: (r) =>
      h('span', null, [
        fmtPrice(r.latestClose),
        h('span', { style: 'color: var(--muted); font-size: 11px' }, r.latestDate ? ` ${r.latestDate}` : ''),
      ]),
  },
  { title: '相对买入涨跌', key: 'latestPctBuy', width: 110, render: (r) => pctCell(r.latestPctBuy) },
  { title: '期间最高', key: 'maxPctBuy', width: 100, render: (r) => pctCell(r.maxPctBuy) },
  { title: '期间最低', key: 'minPctBuy', width: 100, render: (r) => pctCell(r.minPctBuy) },
  {
    title: '触及买点',
    key: 'touchedBuy',
    width: 110,
    render: (r) => boolTag(r.touchedBuy, 'success', '已触及', r.touchedBuyDate),
  },
  {
    title: '破失效价',
    key: 'brokeSell',
    width: 110,
    render: (r) => boolTag(r.brokeSell, 'error', '已破位', r.brokeSellDate),
  },
  {
    title: '实际成交/止损',
    key: 'entryActual',
    width: 120,
    render: (r) =>
      r.entryActual > 0
        ? `${fmtPrice(r.entryActual)} / ${fmtPrice(r.stopActual)}`
        : h('span', { style: 'color: var(--muted)' }, '未确认'),
  },
]

async function refresh(): Promise<void> {
  loading.value = true
  loadError.value = ''
  try {
    rows.value = await fetchRecommendTracking(tradeDate.value ?? '', 10)
  } catch (e) {
    loadError.value = errText(e)
  } finally {
    loading.value = false
  }
}

onMounted(refresh)
</script>
