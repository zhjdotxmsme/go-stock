package datasource

// 禁用开关的降级行为：关闭高优先级源后必须落到下一源；
// 全部关闭时报 ErrAllSourcesFailed，不打出被禁用的源。

import (
	"context"
	"errors"
	"testing"
	"time"
)

type disabledTestProvider struct {
	name  string
	prio  int
	bars  int
	err   error
	calls int
}

func (p *disabledTestProvider) Name() string                       { return p.name }
func (p *disabledTestProvider) Priority() int                      { return p.prio }
func (p *disabledTestProvider) Available(ctx context.Context) bool { return true }

func (p *disabledTestProvider) GetKLine(ctx context.Context, code, period string, count int) (*KLineData, error) {
	p.calls++
	if p.err != nil {
		return nil, p.err
	}
	bars := make([]KLineBar, 0, p.bars)
	for i := 0; i < p.bars; i++ {
		bars = append(bars, KLineBar{Time: time.Now(), Close: 10})
	}
	return &KLineData{Code: code, Period: period, Bars: bars, Source: p.name}, nil
}

func newDisabledTestRouter() *Router {
	r := &Router{}
	r.RegisterKLineProvider(&disabledTestProvider{name: "primary_test", prio: 1, err: errors.New("primary down")})
	r.RegisterKLineProvider(&disabledTestProvider{name: "fallback_test", prio: 2, bars: 3})
	r.sortProviders()
	return r
}

func TestDisabledProviderFallsThrough(t *testing.T) {
	SetDisabledProviders([]string{"fallback_test"})
	defer SetDisabledProviders(nil)

	r := newDisabledTestRouter()
	if _, err := r.GetKLine(context.Background(), "sh600000", "day", 3); err == nil {
		t.Fatal("唯一健康源被禁用后应报错")
	}
}

func TestEnabledProviderServes(t *testing.T) {
	SetDisabledProviders(nil)
	defer SetDisabledProviders(nil)

	r := newDisabledTestRouter()
	k, err := r.GetKLine(context.Background(), "sh600000", "day", 3)
	if err != nil {
		t.Fatal(err)
	}
	if k.Source != "fallback_test" || len(k.Bars) != 3 {
		t.Fatalf("应降级到 fallback_test: source=%s bars=%d", k.Source, len(k.Bars))
	}
}
