/**
 * 数据源管理 API：目录 + 健康度 + 开关（DataSourceHandler 绑定）。
 */

import { GetDataSources, SetDataSourcesEnabled } from '../../wailsjs/go/handler/DataSourceHandler'

export interface ProviderHealth {
  name: string
  totalOK: number
  totalFail: number
  consecFail: number
  lastOK: string
  lastFail: string
  lastErr: string
  avgLatencyMs: number
}

export interface DataSourceInfo {
  name: string
  label: string
  categories: string[]
  enabled: boolean
  health: ProviderHealth
}

export async function fetchDataSources(): Promise<DataSourceInfo[]> {
  return GetDataSources()
}

export async function saveDataSourcesEnabled(enabledNames: string[]): Promise<string> {
  return SetDataSourcesEnabled(enabledNames)
}
