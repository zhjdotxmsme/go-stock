package history

import (
	"testing"

	"go-stock/backend/data"
)

func TestSyncAdjustedFrom_TushareDailyDefault(t *testing.T) {
	if syncAdjustedFrom(nil) != true {
		t.Fatal("nil cfg -> true")
	}
	if syncAdjustedFrom(&data.SettingConfig{Settings: &data.Settings{}}) != true {
		t.Fatal("empty token -> true")
	}
	if syncAdjustedFrom(&data.SettingConfig{Settings: &data.Settings{TushareToken: "x", TushareHistoryAdjusted: false}}) != false {
		t.Fatal("tushare daily default -> false")
	}
	if syncAdjustedFrom(&data.SettingConfig{Settings: &data.Settings{TushareToken: "x", TushareHistoryAdjusted: true}}) != true {
		t.Fatal("tushare pro_bar -> true")
	}
}