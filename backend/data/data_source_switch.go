package data

// 数据源开关：Settings.DisabledDataSources（逗号分隔 provider Name）与
// datasource 运行时禁用清单的同步。启动与保存配置后各调一次。

import (
	"strings"

	"go-stock/backend/data/datasource"
)

// ApplyDataSourceSwitches 把设置里的禁用清单应用到 Router 运行时。
func ApplyDataSourceSwitches() {
	cfg := GetSettingConfigSafe()
	if cfg == nil {
		return
	}
	datasource.SetDisabledProviders(SplitDataSourceNames(cfg.DisabledDataSources))
}

// SplitDataSourceNames 解析逗号分隔的数据源 Name 清单。
func SplitDataSourceNames(csv string) []string {
	out := make([]string, 0, 8)
	for _, n := range strings.Split(csv, ",") {
		n = strings.TrimSpace(n)
		if n != "" {
			out = append(out, n)
		}
	}
	return out
}
