package datasource

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestProviderCallRecordsHealth(t *testing.T) {
	name := "health-test-src"
	SetDisabledProviders(nil)
	defer SetDisabledProviders(nil)

	if err := providerCall(name, func() error { return nil }); err != nil {
		t.Fatal(err)
	}
	if err := providerCall(name, func() error { return errors.New("boom") }); err == nil {
		t.Fatal("应透出业务错误")
	}

	var found *ProviderHealth
	for _, h := range ProviderHealthSnapshot() {
		if h.Name == name {
			cp := h
			found = &cp
		}
	}
	if found == nil {
		t.Fatal("健康快照应包含被调用的源")
	}
	if found.TotalOK != 1 || found.TotalFail != 1 || found.ConsecFail != 1 || found.LastErr != "boom" {
		t.Fatalf("健康统计错误: %+v", found)
	}
	if found.LastOK == "" || found.LastFail == "" {
		t.Fatalf("最近成功/失败时间必须记录: %+v", found)
	}
	if found.AvgLatencyMs < 0 {
		t.Fatalf("延迟均值异常: %+v", found)
	}
	_ = time.Second
}

func TestProviderDisabledSkipsExecution(t *testing.T) {
	name := "health-test-disabled"
	SetDisabledProviders([]string{name})
	defer SetDisabledProviders(nil)

	called := false
	err := providerCall(name, func() error {
		called = true
		return nil
	})
	if !errors.Is(err, ErrProviderDisabled) {
		t.Fatalf("禁用源必须返回 ErrProviderDisabled: %v", err)
	}
	if called {
		t.Fatal("禁用源不得执行取数函数")
	}
	if !ProviderDisabled(name) || ProviderDisabled("other") {
		t.Fatal("禁用清单判断错误")
	}
	SetDisabledProviders(nil)
	if ProviderDisabled(name) {
		t.Fatal("恢复后应重新启用")
	}
	if names := DisabledProviders(); len(names) != 0 {
		t.Fatalf("恢复后清单应为空: %v", names)
	}
}

func TestProviderCallOnDisabledSkipsHealth(t *testing.T) {
	name := "health-test-skip-not-recorded"
	SetDisabledProviders([]string{name})
	defer SetDisabledProviders(nil)
	_ = providerCall(name, func() error { return nil })

	for _, h := range ProviderHealthSnapshot() {
		if h.Name == name {
			t.Fatalf("禁用跳过不应产生健康记录: %+v", h)
		}
	}
	_ = context.Background()
}
