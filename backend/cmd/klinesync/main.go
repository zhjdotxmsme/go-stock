// 命令行触发 K 线同步（与桌面端「数据管理 → 历史同步」同路径），便于部署目录拉数后打包。
//
// 用法（在仓库根目录）:
//
//	go run ./backend/cmd/klinesync -db "D:\_installers\go-stock\data\stock.db" -years 5 -wait 90m
package main

import (
	"context"
	"flag"
	"fmt"
	"os"
	"strings"
	"time"

	"go-stock/backend/data"
	"go-stock/backend/data/backtest"
	"go-stock/backend/data/datasource"
	"go-stock/backend/data/datasource/fallback"
	"go-stock/backend/data/datasource/freestockdb"
	"go-stock/backend/data/history"
	"go-stock/backend/db"
	"go-stock/backend/models"
)

func initRouter() {
	router := datasource.GetRouter()
	cache := datasource.NewCacheLayer(256)
	cache.AutoMigrate()
	router.SetCache(cache)

	cfg := data.GetSettingConfigSafe()
	freestockdb.Setup(router, freestockdb.Config{
		Enabled:   cfg.FreeStockDBEnable,
		ExePath:   cfg.FreeStockDBPath,
		Addr:      cfg.FreeStockDBAddr,
		AutoStart: cfg.FreeStockDBAutoStart,
	})

	fallback.RegisterQuoteChain(router)
	fallback.RegisterKLineChain(router)
	fallback.RegisterNewsChain(router)
	fallback.RegisterFundamentalChain(router)
	fallback.RegisterSectorChain(router)
	fallback.RegisterSnapshotChain(router)
	fallback.RegisterFreeDataSources(router)
	data.ApplyDataSourceSwitches()
}

func countSync(status string) int64 {
	var n int64
	_ = db.Dao.Model(&models.KLineSyncLog{}).Where("status = ?", status).Count(&n).Error
	return n
}

func main() {
	dbPath := flag.String("db", "", "SQLite 路径（如 D:\\_installers\\go-stock\\data\\stock.db）")
	years := flag.Int("years", 5, "历史同步年数")
	wait := flag.Duration("wait", 90*time.Minute, "最长等待 worker 清空 pending/running")
	retryFailed := flag.Bool("retry-failed", false, "只重试 failed 和僵死 running，不扫描全市场、不延长已完成任务")
	catchUp := flag.Bool("catch-up", false, "把断点或截止日早于 -through 的已完成任务重新排队，只补尾部")
	through := flag.String("through", "", "catch-up 截止日 YYYY-MM-DD，默认今天")
	codes := flag.String("codes", "", "只同步指定代码（逗号分隔，如 sh600519,sz000001），跳过全市场扫描")
	flag.Parse()
	if strings.TrimSpace(*dbPath) == "" {
		fmt.Fprintln(os.Stderr, "必须指定 -db")
		os.Exit(2)
	}

	// 传裸路径：DSN 参数统一由 db.dsnForPath 拼装（自拼会与它叠加产生双 ? 坏 DSN）。
	db.Init(*dbPath)
	initRouter()

	svc := backtest.NewService()
	if *catchUp {
		n, err := svc.CatchUpSync(*through)
		if err != nil {
			fmt.Fprintf(os.Stderr, "CatchUpSync: %v\n", err)
			os.Exit(1)
		}
		label := strings.TrimSpace(*through)
		if label == "" {
			label = "今天"
		}
		fmt.Printf("已重新排队 %d 条需要补到 %s 的任务\n", n, label)
	} else if *retryFailed {
		n, err := svc.RetryFailedSync()
		if err != nil {
			fmt.Fprintf(os.Stderr, "RetryFailedSync: %v\n", err)
			os.Exit(1)
		}
		fmt.Printf("已重新排队 %d 条 failed/僵死任务\n", n)
	} else if strings.TrimSpace(*codes) != "" {
		startDate := time.Now().AddDate(-*years, 0, 0).Format("2006-01-02")
		endDate := time.Now().Format("2006-01-02")
		adjusted := history.SyncAdjustedFlag()
		for _, c := range strings.Split(*codes, ",") {
			code := strings.TrimSpace(c)
			if code == "" {
				continue
			}
			if err := history.CreateSyncTask(context.Background(), code, "day", startDate, endDate, adjusted); err != nil {
				fmt.Fprintf(os.Stderr, "create task %s: %v\n", code, err)
				os.Exit(1)
			}
			fmt.Printf("已排队 %s [%s ~ %s] adjusted=%v\n", code, startDate, endDate, adjusted)
		}
		backtest.StartSyncWorkers()
	} else {
		history.PrepareSyncQueueOnStartup(func() {
			svc.ResumePendingSyncTasks()
		})
		if err := svc.StartHistoricalSync(*years); err != nil {
			fmt.Fprintf(os.Stderr, "StartHistoricalSync: %v\n", err)
			os.Exit(1)
		}
		svc.ResumePendingSyncTasks()
	}

	deadline := time.Now().Add(*wait)
	for time.Now().Before(deadline) {
		pending := countSync(history.SyncStatusPending)
		running := countSync(history.SyncStatusRunning)
		fmt.Printf("[%s] pending=%d running=%d\n", time.Now().Format("15:04:05"), pending, running)
		if pending == 0 && running == 0 {
			fmt.Println("同步队列已空，结束等待")
			break
		}
		time.Sleep(30 * time.Second)
	}

	pending := countSync(history.SyncStatusPending)
	running := countSync(history.SyncStatusRunning)
	if pending > 0 || running > 0 {
		fmt.Printf("等待超时或仍有任务：pending=%d running=%d（可再次运行本命令或启动客户端继续）\n", pending, running)
	}
}
