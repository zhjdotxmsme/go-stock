package main

import (
	"context"
	"fmt"
	"go-stock/backend/data"
	"go-stock/backend/data/backtest"
	"go-stock/backend/db"
	"go-stock/backend/handler"
	"sync"
	"time"
	// 内嵌 IANA 时区数据库，避免发行版二进制因找不到 GOROOT/lib/time/zoneinfo.zip
	// 导致 time.LoadLocation("Asia/Shanghai") 失败（loc 为 nil 时 Time.In 会 panic）
	_ "time/tzdata"

	"github.com/coocood/freecache"
	"github.com/robfig/cron/v3"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx                   context.Context
	cache                 *freecache.Cache
	cron                  *cron.Cron
	cronEntrys            map[string]cron.EntryID
	cronEntrysMu          sync.Mutex
	AiTools               []data.Tool
	stockAlertMu          sync.Mutex
	stockAlertLastSent    map[string]time.Time
	priceAtAlertReset     map[string]float64
	notificationHandler   *handler.NotificationHandler
	dailyPickHandler      *handler.DailyPickHandler
	fundHandler           *handler.FundHandler
	commodityHandler      *handler.CommodityHandler
	newsHandler           *handler.NewsHandler
	marketHandler         *handler.MarketHandler
	agentHandler          *handler.AgentHandler
	analysisHandler       *handler.AnalysisHandler
	stockHandler          *handler.StockHandler
	systemHandler         *handler.SystemHandler
	tradingHandler        *handler.TradingRecordHandler
	stockChangeHandler    *handler.StockChangeHandler
	khunterHandler        *handler.KhunterHandler
	analysisCenterHandler *handler.AnalysisCenterHandler
	dataSourceHandler     *handler.DataSourceHandler
}

// NewApp creates a new App application struct
func NewApp() *App {
	cacheSize := 512 * 1024
	cache := freecache.NewCache(cacheSize)
	c := cron.New(cron.WithSeconds(), cron.WithChain(cron.Recover(cron.DefaultLogger)))
	c.Start()
	// 凌晨低峰历史大表清理（与启动补跑双保险，见 data.CleanupHistoryData）
	c.AddFunc("0 0 2 * * *", data.CleanupHistoryData)
	var tools []data.Tool
	tools = data.Tools(tools)
	app := &App{
		cache:              cache,
		cron:               c,
		cronEntrys:         make(map[string]cron.EntryID),
		AiTools:            tools,
		stockAlertLastSent: make(map[string]time.Time),
		priceAtAlertReset:  make(map[string]float64),
	}
	// emit 是 backend 层统一的事件发射适配：闭包在调用期读取 app.ctx（启动后非 nil），
	// 与原先 handler 内部 currentCtx() 的延迟语义一致。
	emit := func(event string, payload ...any) {
		if app.ctx == nil {
			return
		}
		runtime.EventsEmit(app.ctx, event, payload...)
	}
	data.SetEventEmitter(emit)
	app.notificationHandler = handler.NewNotificationHandler(cache, func() context.Context { return app.ctx }, emit)
	app.dailyPickHandler = handler.NewDefaultDailyPickHandler(emit)
	app.fundHandler = handler.NewDefaultFundHandler(func() context.Context { return app.ctx })
	app.commodityHandler = handler.NewCommodityHandler()
	app.newsHandler = handler.NewDefaultNewsHandler(func() context.Context { return app.ctx })
	app.marketHandler = handler.NewMarketHandler(cache, func() context.Context { return app.ctx })
	app.agentHandler = handler.NewAgentHandler(func() context.Context { return app.ctx }, emit)
	app.analysisHandler = handler.NewDefaultAnalysisHandler(func() context.Context { return app.ctx })
	app.stockHandler = handler.NewStockHandler()
	app.systemHandler = handler.NewSystemHandler(cache, func() context.Context { return app.ctx }, emit, c, Version, VersionCommit, OFFICIAL_STATEMENT, BuildKey, icon, alipay, wxpay, wxgzh, userManual)
	app.tradingHandler = handler.NewDefaultTradingRecordHandler(func() context.Context { return app.ctx }, emit)
	app.stockChangeHandler = handler.NewDefaultStockChangeHandler(func() context.Context { return app.ctx })
	app.khunterHandler = handler.NewKhunterHandler(emit)
	app.analysisCenterHandler = handler.NewAnalysisCenterHandler()
	app.dataSourceHandler = handler.NewDataSourceHandler()
	return app
}

func (a *App) setCronEntry(key string, id cron.EntryID) {
	a.cronEntrysMu.Lock()
	a.cronEntrys[key] = id
	a.cronEntrysMu.Unlock()
}

func (a *App) getCronEntry(key string) (cron.EntryID, bool) {
	a.cronEntrysMu.Lock()
	id, exists := a.cronEntrys[key]
	a.cronEntrysMu.Unlock()
	return id, exists
}

func (a *App) removeCronEntry(key string) {
	a.cronEntrysMu.Lock()
	delete(a.cronEntrys, key)
	a.cronEntrysMu.Unlock()
}

func (a *App) QuitApp() {
	if a.ctx != nil {
		if a.cron != nil {
			a.cron.Stop()
		}
		runtime.Quit(a.ctx)
	}
}

// domReady is called after front-end resources have been loaded
func (a *App) domReady(ctx context.Context) {
	defer PanicHandler()
	defer func() {
		// 增加延迟确保前端已准备好接收事件
		go func() {
			time.Sleep(2 * time.Second)
			runtime.EventsEmit(a.ctx, "loadingMsg", "done")
		}()
	}()

	if stocksBin != nil && len(stocksBin) > 0 {
		go runtime.EventsEmit(a.ctx, "loadingMsg", "检查A股基础信息...")
		go initStockData(a.ctx)
	}

	if stocksBinHK != nil && len(stocksBinHK) > 0 {
		go runtime.EventsEmit(a.ctx, "loadingMsg", "检查港股基础信息...")
		go initStockDataHK(a.ctx)
	}

	if stocksBinUS != nil && len(stocksBinUS) > 0 {
		go runtime.EventsEmit(a.ctx, "loadingMsg", "检查美股基础信息...")
		go initStockDataUS(a.ctx)
	}
	updateBasicInfo()
	// 恢复进程重启前遗留的 K 线同步任务（workers 是进程内 goroutine，重启后无人消费）
	go backtest.NewService().ResumePendingSyncTasks()
	// 收盘后 15:10 自动补当日尾部：盘中完成的同步拿不到当日 bar，无需重启即可放行狩猎场确认
	go backtest.NewService().ScheduleAfterCloseCatchUp()
	a.registerStartupCronTasks()
}

// shutdown is called at application termination
func (a *App) shutdown(ctx context.Context) {
	defer PanicHandler()
	// 记录当前窗口大小，供下次启动时还原
	if a.ctx != nil {
		if w, h := runtime.WindowGetSize(a.ctx); w > 0 && h > 0 {
			cfg := data.GetSettingConfig()
			cfg.WindowWidth = w
			cfg.WindowHeight = h
			data.UpdateConfig(cfg)
			//logger.SugaredLogger.Infof("save window size: %dx%d", w, h)
		}
	}
	//logger.SugaredLogger.Infof("application shutdown Version:%s", Version)
	// WAL checkpoint 收尾：避免残留大体积脏 WAL，拖慢下次启动
	db.Close(15 * time.Second)
}
func onExit(a *App) {
	// 清理操作
	//logger.SugaredLogger.Infof("systray onExit")
	//systray.Quit()
	//runtime.Quit(a.ctx)
}

func (a *App) UpdateConfig(settingConfig *data.SettingConfig) string {
	if settingConfig.RefreshInterval > 0 {
		// 价格监控定时任务仍由 App 侧管理（MonitorStockPrices 含完整报警逻辑），
		// 避免 systemHandler 重复注册其内部的简化版监控。
		if entryID, exists := a.getCronEntry("MonitorStockPrices"); exists {
			a.cron.Remove(entryID)
		}
		id, _ := a.cron.AddFunc(fmt.Sprintf("@every %ds", settingConfig.RefreshInterval), func() {
			MonitorStockPrices(a)
		})
		a.setCronEntry("MonitorStockPrices", id)

		cfg := *settingConfig
		cfg.RefreshInterval = 0
		return a.systemHandler.UpdateConfig(&cfg)
	}

	return a.systemHandler.UpdateConfig(settingConfig)
}

// InitCronTasks 在应用启动时，自动为启用状态的定时任务创建调度
func (a *App) InitCronTasks() {
	a.systemHandler.InitCronTasks()
}

func (a *App) GenerateSkillFromURL(url string) string {
	skill, confidence, err := a.systemHandler.GenerateSkillFromURL(url)
	if err != nil {
		return err.Error()
	}
	return fmt.Sprintf("技能草稿生成成功（置信度: %.2f），请前往技能管理查看并启用。\n名称: %s\n分类: %s\n描述: %s\n触发关键词: %s",
		confidence, skill.Name, skill.Category, skill.Description, skill.TriggerKeywords)
}
