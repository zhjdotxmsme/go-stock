package data

import (
	"encoding/json"
	"fmt"
	"strconv"
	"time"

	"go-stock/backend/models"
	"go-stock/backend/stockcode"

	"github.com/go-resty/resty/v2"
)

// sinaFlowRow 新浪历史资金流（ssl_qsfx_lscjfb）。
// r0 超大单、r1 大单、r2 中单、r3 小单；*_net 为净额（元），无后缀的是该档成交额（元）。
// 净占比按该档净额 / 四档成交额合计，换成百分数，和东财落库口径对齐。
type sinaFlowRow struct {
	OpenDate    string `json:"opendate"`
	Trade       string `json:"trade"`
	ChangeRatio string `json:"changeratio"`
	NetAmount   string `json:"netamount"`
	R0          string `json:"r0"`
	R1          string `json:"r1"`
	R2          string `json:"r2"`
	R3          string `json:"r3"`
	R0Net       string `json:"r0_net"`
	R1Net       string `json:"r1_net"`
	R2Net       string `json:"r2_net"`
	R3Net       string `json:"r3_net"`
}

// FetchSinaMoneyFlow 拉一页新浪日资金流，日期从新到旧。
// 东财 push 域名不可达时用它补历史。page 从 1 开始。
func FetchSinaMoneyFlow(stockCode string, page, num int) ([]models.StockMoneyDataHis, error) {
	code := stockcode.Normalize(stockCode)
	if code == "" {
		return nil, fmt.Errorf("无效股票代码 %s", stockCode)
	}
	if page < 1 {
		page = 1
	}
	if num <= 0 {
		num = 500
	}
	url := fmt.Sprintf(
		"https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/MoneyFlow.ssl_qsfx_lscjfb?page=%d&num=%d&sort=opendate&asc=0&daima=%s",
		page, num, code,
	)
	resp, err := resty.New().SetTimeout(30*time.Second).R().
		SetHeader("User-Agent", "Mozilla/5.0").
		SetHeader("Referer", "https://finance.sina.com.cn/").
		Get(url)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode() != 200 {
		return nil, fmt.Errorf("新浪资金流 HTTP %d", resp.StatusCode())
	}
	body := resp.Body()
	if len(body) == 0 || string(body) == "null" {
		return nil, nil
	}
	var rows []sinaFlowRow
	if err := json.Unmarshal(body, &rows); err != nil {
		return nil, fmt.Errorf("新浪资金流解析失败: %w", err)
	}
	out := make([]models.StockMoneyDataHis, 0, len(rows))
	for _, row := range rows {
		if his, ok := sinaFlowToHis(row); ok {
			out = append(out, his)
		}
	}
	return out, nil
}

func sinaFlowToHis(row sinaFlowRow) (models.StockMoneyDataHis, bool) {
	if row.OpenDate == "" {
		return models.StockMoneyDataHis{}, false
	}
	r0 := sinaFloat(row.R0)
	r1 := sinaFloat(row.R1)
	r2 := sinaFloat(row.R2)
	r3 := sinaFloat(row.R3)
	n0 := sinaFloat(row.R0Net)
	n1 := sinaFloat(row.R1Net)
	n2 := sinaFloat(row.R2Net)
	n3 := sinaFloat(row.R3Net)
	total := r0 + r1 + r2 + r3
	pct := func(net float64) float64 {
		if total == 0 {
			return 0
		}
		return net / total * 100
	}
	return models.StockMoneyDataHis{
		Date: row.OpenDate,
		F62:  sinaNum(n0 + n1), // 主力 = 超大单 + 大单
		F184: sinaNum(pct(n0 + n1)),
		F66:  sinaNum(n0),
		F69:  sinaNum(pct(n0)),
		F72:  sinaNum(n1),
		F75:  sinaNum(pct(n1)),
		F78:  sinaNum(n2),
		F81:  sinaNum(pct(n2)),
		F84:  sinaNum(n3),
		F87:  sinaNum(pct(n3)),
		F2:   row.Trade,
		F3:   sinaNum(sinaFloat(row.ChangeRatio) * 100),
	}, true
}

func sinaFloat(s string) float64 {
	v, _ := strconv.ParseFloat(s, 64)
	return v
}

func sinaNum(v float64) string {
	return strconv.FormatFloat(v, 'f', -1, 64)
}
