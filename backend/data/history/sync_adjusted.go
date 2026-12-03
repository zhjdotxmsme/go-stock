package history

import (
	"strings"

	"go-stock/backend/data"
)

// syncAdjustedFrom 根据配置判断历史同步是否写前复权。
func syncAdjustedFrom(cfg *data.SettingConfig) bool {
	if cfg == nil || strings.TrimSpace(cfg.TushareToken) == "" {
		return true
	}
	return cfg.TushareHistoryAdjusted
}

// SyncAdjustedFlag 历史 K 线同步任务是否写前复权序列。
// 配置了 Tushare Token 且未开 TushareHistoryAdjusted 时走 daily 不复权（120 积分档）。
func SyncAdjustedFlag() bool {
	return syncAdjustedFrom(data.GetSettingConfigSafe())
}