// 一次性程序：回填沪深300指数日K（khunter 风险档依赖），走生产同款同步路径。
package main

import (
	"context"
	"fmt"
	"time"

	"go-stock/backend/data"
	"go-stock/backend/data/datasource"
	"go-stock/backend/data/datasource/fallback"
	"go-stock/backend/data/datasource/freestockdb"
	"go-stock/backend/data/history"
	"go-stock/backend/db"
)

func main() {
	db.Init("D:/_installers/go-stock/data/stock.db")
	router := datasource.GetRouter()
	cache := datasource.NewCacheLayer(256)
	cache.AutoMigrate()
	router.SetCache(cache)
	_ = data.GetSettingConfigSafe()
	freestockdb.Setup(router, freestockdb.Config{})
	fallback.RegisterQuoteChain(router)
	fallback.RegisterKLineChain(router)
	fallback.RegisterNewsChain(router)
	fallback.RegisterFundamentalChain(router)
	fallback.RegisterSectorChain(router)
	fallback.RegisterSnapshotChain(router)
	fallback.RegisterFreeDataSources(router)

	ctx := context.Background()
	start := time.Now().AddDate(-3, 0, 0).Format("2006-01-02")
	end := time.Now().Format("2006-01-02")
	if err := history.SyncKLineForStock(ctx, "sh000300", "day", start, end, false); err != nil {
		fmt.Println("SYNC_ERROR:", err)
		return
	}
	fmt.Println("index sync done:", start, "->", end)
}
