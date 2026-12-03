import test from 'node:test'
import assert from 'node:assert/strict'
import {
  blendedScore, tabFromQuery, rowSubtitle, errText, stepIndex,
  formatChangePct, formatConfidence, formatWeight,
  observationStatusView,
  type SubtitleInput,
} from '../src/components/analysis/recommend.ts'

test('有因子按权重混分，无因子保持原分（与后端 round2 同口径）', () => {
  assert.equal(blendedScore(80, 60, 0.05), 79)
  assert.equal(blendedScore(70, 50, 0), 70)
  assert.equal(blendedScore(66.6, 60, 0.05), 66.27)
})

test('旧推荐 tab 并进智能流水线，未知值也回到 pipeline', () => {
  assert.equal(tabFromQuery('khunter'), 'khunter')
  assert.equal(tabFromQuery('tracking'), 'tracking')
  assert.equal(tabFromQuery('recommend'), 'pipeline')
  assert.equal(tabFromQuery('nope'), 'pipeline')
  assert.equal(tabFromQuery(undefined), 'pipeline')
})

test('步骤下标从 1 起，完成时停在最后一步', () => {
  const keys = ['data', 'scan', 'observe', 'confirm']
  assert.equal(stepIndex('data', keys, true), 1)
  assert.equal(stepIndex('scan', keys, true), 2)
  assert.equal(stepIndex('confirm', keys, true), 4)
  assert.equal(stepIndex('done', keys, false), 4)
  assert.equal(stepIndex('', keys, false), 0)
})

test('降级行必须显示原因而不是当成有因子', () => {
  assert.match(
    rowSubtitle({ hasFactor: false, degraded: true, degradedReason: 'KRONOS_OFFLINE' } satisfies SubtitleInput),
    /KRONOS_OFFLINE/,
  )
  assert.equal(rowSubtitle({ hasFactor: false, degraded: false } satisfies SubtitleInput), '')
})

test('观察状态使用后端实际中文状态，不把观察中画成未知', () => {
  assert.deepEqual(observationStatusView('观察中'), { type: 'warning', label: '观察中' })
  assert.deepEqual(observationStatusView('已确认'), { type: 'success', label: '已确认' })
  assert.deepEqual(observationStatusView('已过期'), { type: 'default', label: '已过期' })
  assert.deepEqual(observationStatusView('nope'), { type: 'default', label: 'nope' })
})

test('异常归一化为可读文案（不依赖 any）', () => {
  assert.equal(errText(new Error('KRONOS_DISABLED')), 'KRONOS_DISABLED')
  assert.equal(errText('boom'), 'boom')
  assert.equal(errText(undefined), '未知错误')
})

test('涨幅和置信度不再乘 100，权重仍按小数转百分数', () => {
  assert.equal(formatChangePct(2.5), '+2.5%')
  assert.equal(formatChangePct(-1.2), '-1.2%')
  assert.equal(formatChangePct(0), '0.0%')
  assert.equal(formatConfidence(72), '72/100')
  assert.equal(formatWeight(0.05), '5.0%')
  assert.equal(formatChangePct(undefined), '-')
})
