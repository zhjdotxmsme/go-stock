package handler

import (
	"strings"

	"go-stock/backend/data"
	"go-stock/backend/data/datasource"
	"go-stock/backend/db"
)

// DataSourceHandler 数据源开关与健康度 Wails 绑定（数据管理页用）。
type DataSourceHandler struct{}

func NewDataSourceHandler() *DataSourceHandler { return &DataSourceHandler{} }

// DataSourceInfo 数据源目录项 + 开关态 + 健康度。
type DataSourceInfo struct {
	Name       string                    `json:"name"`
	Label      string                    `json:"label"`
	Categories []string                  `json:"categories"`
	Enabled    bool                      `json:"enabled"`
	Health     datasource.ProviderHealth `json:"health"`
}

// GetDataSources 列出全部内置数据源：目录 + 开关 + 健康度快照。
func (h *DataSourceHandler) GetDataSources() ([]DataSourceInfo, error) {
	health := map[string]datasource.ProviderHealth{}
	for _, hp := range datasource.ProviderHealthSnapshot() {
		health[hp.Name] = hp
	}
	disabled := map[string]struct{}{}
	for _, n := range datasource.DisabledProviders() {
		disabled[n] = struct{}{}
	}
	out := make([]DataSourceInfo, 0, 16)
	for _, p := range datasource.ProviderCatalog() {
		_, off := disabled[p.Name]
		hp, ok := health[p.Name]
		if !ok {
			hp = datasource.ProviderHealth{Name: p.Name}
		}
		out = append(out, DataSourceInfo{
			Name:       p.Name,
			Label:      p.Label,
			Categories: p.Categories,
			Enabled:    !off,
			Health:     hp,
		})
	}
	return out, nil
}

// SetDataSourcesEnabled 全量保存启用清单（未列出的内置源视为关闭），运行时立即生效。
// 单列更新 Settings，避免整表覆盖与前端旧状态互相踩。
func (h *DataSourceHandler) SetDataSourcesEnabled(enabledNames []string) (string, error) {
	catalog := datasource.ProviderCatalog()
	inCatalog := map[string]struct{}{}
	for _, p := range catalog {
		inCatalog[p.Name] = struct{}{}
	}
	seen := map[string]struct{}{}
	enabled := make([]string, 0, len(enabledNames))
	for _, n := range enabledNames {
		n = strings.TrimSpace(n)
		if n == "" {
			continue
		}
		if _, ok := inCatalog[n]; !ok {
			return "未知数据源: " + n, nil
		}
		if _, dup := seen[n]; dup {
			continue
		}
		seen[n] = struct{}{}
		enabled = append(enabled, n)
	}
	disabled := make([]string, 0, len(catalog))
	for _, p := range catalog {
		if _, ok := seen[p.Name]; !ok {
			disabled = append(disabled, p.Name)
		}
	}
	csv := strings.Join(disabled, ",")

	cfg := data.GetSettingConfigSafe()
	if cfg == nil || db.Dao == nil {
		return "数据库未初始化", nil
	}
	if err := db.Dao.Model(&data.Settings{}).Where("id = ?", cfg.ID).
		Update("disabled_data_sources", csv).Error; err != nil {
		return "保存失败: " + err.Error(), nil
	}
	cfg.DisabledDataSources = csv
	datasource.SetDisabledProviders(disabled)
	return "保存成功", nil
}
