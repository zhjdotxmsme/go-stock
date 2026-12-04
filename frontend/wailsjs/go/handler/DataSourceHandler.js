// @ts-check
// This file is manually maintained (rule 4: wails build -skipbindings 不会重新生成绑定)

export function GetDataSources() {
  return window['go']['handler']['DataSourceHandler']['GetDataSources']();
}

export function SetDataSourcesEnabled(arg1) {
  return window['go']['handler']['DataSourceHandler']['SetDataSourcesEnabled'](arg1);
}
