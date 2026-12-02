package data

import "testing"

func TestSinaFlowToHisUsesMainAsSuperPlusLarge(t *testing.T) {
	his, ok := sinaFlowToHis(sinaFlowRow{
		OpenDate:    "2026-11-23",
		Trade:       "19.2700",
		ChangeRatio: "0.0593733",
		R0:          "64052753",
		R1:          "161037946.8",
		R2:          "116213072.33",
		R3:          "50805398.1",
		R0Net:       "8023878",
		R1Net:       "17693180.2",
		R2Net:       "-2071675.43",
		R3Net:       "2603756.1",
	})
	if !ok {
		t.Fatal("应能转换")
	}
	if his.Date != "2026-11-23" || his.F2 != "19.2700" {
		t.Fatalf("日期或收盘价不对: %+v", his)
	}
	main := sinaFloat(his.F62)
	if main < 25717058 || main > 25717059 {
		t.Fatalf("主力应是超大单加大单，got %s", his.F62)
	}
	ratio := sinaFloat(his.F184)
	if ratio < 6.5 || ratio > 6.6 {
		t.Fatalf("主力净占比应约 6.56%%，got %s", his.F184)
	}
	pct := sinaFloat(his.F3)
	if pct < 5.9 || pct > 6.0 {
		t.Fatalf("涨跌幅应换成百分数，got %s", his.F3)
	}
	if _, ok := sinaFlowToHis(sinaFlowRow{}); ok {
		t.Fatal("空日期不能转换")
	}
}
