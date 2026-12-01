package scorer

import "testing"

func TestTechnicalScoreSum(t *testing.T) {
	s := TechnicalScorer{}
	d := s.Score([]Hit{{Name: "仙人指路", Weight: 70}, {Name: "W底", Weight: 50}})
	if d.Score != 100 || d.Veto {
		t.Fatalf("expect 100 无否决, got %+v", d)
	}
	// 空命中
	d = s.Score(nil)
	if d.Score != 0 {
		t.Fatalf("expect 0, got %+v", d)
	}
}

func TestTechnicalOverride(t *testing.T) {
	s := TechnicalScorer{Overrides: map[string]int{"W底": 30}}
	d := s.Score([]Hit{{Name: "W底", Weight: 50}})
	if d.Score != 30 {
		t.Fatalf("override 应生效为 30, got %+v", d)
	}
}
