package data

import "testing"

func TestEastMoneyFlowSecID(t *testing.T) {
	cases := []struct {
		in, want string
	}{
		{"sh600519", "1.600519"},
		{"sz000001", "0.000001"},
		{"600519", "1.600519"},
		{"000001", "0.000001"},
	}
	for _, c := range cases {
		if got := eastMoneyFlowSecID(c.in); got != c.want {
			t.Errorf("%s → %s，want %s", c.in, got, c.want)
		}
	}
}
