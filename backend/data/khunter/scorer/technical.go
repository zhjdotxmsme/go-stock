package scorer

import (
	"encoding/json"
	"math"
	"os"
)

// TechnicalScorer 技术面得分 = Σ 命中策略权重（Overrides 可按名称覆盖权重）
type TechnicalScorer struct {
	Overrides map[string]int
}

func (s TechnicalScorer) Score(hits []Hit) DimScore {
	total := 0.0
	strategies := make([]map[string]any, 0, len(hits))
	for _, h := range hits {
		w := h.Weight
		if ow, ok := s.Overrides[h.Name]; ok {
			w = ow
		}
		total += float64(w)
		strategies = append(strategies, map[string]any{
			"name": h.Name, "weight": w, "reasons": h.Reasons,
		})
	}
	return DimScore{Score: math.Max(-100, math.Min(100, total)), Detail: map[string]any{
		"hits":       len(hits),
		"strategies": strategies,
	}}
}

// LoadTechnicalOverrides 加载权重覆盖配置；文件不存在或解析失败返回 nil
func LoadTechnicalOverrides(path string) map[string]int {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil
	}
	var cfg struct {
		Overrides map[string]int `json:"overrides"`
	}
	if json.Unmarshal(data, &cfg) != nil {
		return nil
	}
	return cfg.Overrides
}
