// 命令行补齐日资金流历史（与流水线同一套翻页落库），不依赖桌面端当次候选。
//
// 用法（在仓库根目录）:
//
//	go run ./backend/cmd/moneyflowsync -db "D:\_installers\go-stock\data\stock.db"              # 只补信号池
//	go run ./backend/cmd/moneyflowsync -db "D:\_installers\go-stock\data\stock.db" -all          # 全市场
//	go run ./backend/cmd/moneyflowsync -db "D:\_installers\go-stock\data\stock.db" -codes sh600519,sz000001
package main

import (
	"context"
	"flag"
	"fmt"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"go-stock/backend/data/khunter"
	"go-stock/backend/db"
	"go-stock/backend/models"
	"go-stock/backend/stockcode"
	"go-stock/backend/util/timeutil"
)

func dsn(path string) string {
	if strings.Contains(path, "?") {
		return path
	}
	return path + "?_busy_timeout=10000&_journal_mode=WAL&_synchronous=NORMAL&_cache_size=-524288"
}

func main() {
	dbPath := flag.String("db", "", "SQLite 路径（如 D:\\_installers\\go-stock\\data\\stock.db）")
	through := flag.String("through", "", "补到该交易日 YYYY-MM-DD，默认今天")
	codesFlag := flag.String("codes", "", "只补这些代码，逗号分隔；空=信号池")
	all := flag.Bool("all", false, "补全市场 A 股（默认只补信号池）")
	limit := flag.Int("limit", 0, "最多处理多少只，0=全部")
	flag.Parse()
	if strings.TrimSpace(*dbPath) == "" {
		fmt.Fprintln(os.Stderr, "必须指定 -db")
		os.Exit(2)
	}
	if _, err := os.Stat(*dbPath); err != nil {
		fmt.Fprintf(os.Stderr, "数据库不存在: %s (%v)\n", *dbPath, err)
		os.Exit(2)
	}

	db.Init(dsn(*dbPath))
	if err := khunter.EnsureMigrate(); err != nil {
		fmt.Fprintf(os.Stderr, "建表失败: %v\n", err)
		os.Exit(1)
	}

	end := strings.TrimSpace(*through)
	if end == "" {
		end = timeutil.DateStr(time.Now())
	}
	codes, err := loadCodes(*codesFlag, *all, *limit)
	if err != nil {
		fmt.Fprintf(os.Stderr, "读取股票清单失败: %v\n", err)
		os.Exit(1)
	}
	printCoverage("补数前")
	fmt.Printf("资金流回补 %d 只，截止 %s\n", len(codes), end)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	started := time.Now()
	done, err := khunter.SyncMoneyFlow(ctx, codes, end)
	printCoverage("补数后")
	fmt.Printf("完成 %d/%d 只已覆盖，用时 %s\n", done, len(codes), time.Since(started).Round(time.Second))
	if err != nil {
		fmt.Fprintf(os.Stderr, "中断: %v\n", err)
		os.Exit(1)
	}
}

func loadCodes(raw string, all bool, limit int) ([]string, error) {
	var codes []string
	if strings.TrimSpace(raw) != "" {
		for _, part := range strings.Split(raw, ",") {
			code := stockcode.Normalize(strings.TrimSpace(part))
			if code != "" {
				codes = append(codes, code)
			}
		}
	} else if all {
		var infos []models.AllStockInfo
		if err := db.Dao.Model(&models.AllStockInfo{}).
			Where("secucode LIKE ? OR secucode LIKE ?", "%.SH", "%.SZ").
			Find(&infos).Error; err != nil {
			return nil, err
		}
		seen := make(map[string]struct{}, len(infos))
		for _, info := range infos {
			code := stockcode.Normalize(info.SECURITYCODE)
			if code == "" {
				code = stockcode.Normalize(info.SECUCODE)
			}
			if code == "" {
				continue
			}
			if _, ok := seen[code]; ok {
				continue
			}
			seen[code] = struct{}{}
			codes = append(codes, code)
		}
	} else {
		// 默认：信号池（signals ∪ scores ∪ observations 的 distinct code）
		var rows []struct{ Code string }
		if err := db.Dao.Raw(`SELECT DISTINCT code FROM (
			SELECT code FROM khunter_signals
			UNION SELECT code FROM khunter_scores
			UNION SELECT code FROM khunter_observations
		) ORDER BY code`).Scan(&rows).Error; err != nil {
			return nil, err
		}
		for _, r := range rows {
			code := stockcode.Normalize(r.Code)
			if code != "" {
				codes = append(codes, code)
			}
		}
	}
	if limit > 0 && len(codes) > limit {
		codes = codes[:limit]
	}
	return codes, nil
}

func printCoverage(label string) {
	type span struct {
		Rows   int64
		Codes  int64
		Oldest string
		Newest string
	}
	var s span
	_ = db.Dao.Raw(`SELECT COUNT(*) AS rows, COUNT(DISTINCT code) AS codes, MIN(date) AS oldest, MAX(date) AS newest FROM khunter_money_flow_daily`).Scan(&s).Error
	fmt.Printf("%s: %d 行 / %d 只，%s ~ %s\n", label, s.Rows, s.Codes, s.Oldest, s.Newest)
}
