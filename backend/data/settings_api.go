package data

import (
	"encoding/json"
	"errors"
	"go-stock/backend/db"
	"go-stock/backend/logger"
	"time"

	"github.com/samber/lo"
	"gorm.io/gorm"
)

type Settings struct {
	gorm.Model
	TushareToken            string `json:"tushareToken"`
	// TushareHistoryAdjusted 为 true 时用 pro_bar(qfq) 并配合历史同步 adjusted=true；120 积分请保持 false 走 daily。
	TushareHistoryAdjusted bool `json:"tushareHistoryAdjusted" gorm:"column:tushare_history_adjusted"`
	LocalPushEnable bool   `json:"localPushEnable"`
	DingPushEnable  bool   `json:"dingPushEnable"`
	DingRobot       string `json:"dingRobot"`
	// 企业微信推送
	WechatPushEnable bool   `json:"wechatPushEnable"`
	WechatRobot      string `json:"wechatRobot"`
	// 飞书推送
	FeishuPushEnable bool   `json:"feishuPushEnable"`
	FeishuRobot      string `json:"feishuRobot"`
	// Telegram 推送
	TelegramPushEnable bool   `json:"telegramPushEnable"`
	TelegramBotToken   string `json:"telegramBotToken"`
	TelegramChatID     string `json:"telegramChatID"`
	// 邮件推送
	EmailPushEnable        bool   `json:"emailPushEnable"`
	EmailSmtpHost          string `json:"emailSmtpHost"`
	EmailSmtpPort          int    `json:"emailSmtpPort"`
	EmailSmtpUser          string `json:"emailSmtpUser"`
	EmailSmtpPass          string `json:"emailSmtpPass"`
	EmailTo                string `json:"emailTo"`
	UpdateBasicInfoOnStart bool   `json:"updateBasicInfoOnStart"`
	RefreshInterval        int64  `json:"refreshInterval"`
	OpenAiEnable           bool   `json:"openAiEnable"`
	Prompt                 string `json:"prompt"`
	CheckUpdate            bool   `json:"checkUpdate"`
	UpdateChannel          string `json:"updateChannel"`
	QuestionTemplate       string `json:"questionTemplate"`
	CrawlTimeOut           int64  `json:"crawlTimeOut"`
	KDays                  int64  `json:"kDays"`
	EnableDanmu            bool   `json:"enableDanmu"`
	BrowserPath            string `json:"browserPath"`
	EnableNews             bool   `json:"enableNews"`
	DarkTheme              bool   `json:"darkTheme"`
	BrowserPoolSize        int    `json:"browserPoolSize"`
	EnableFund             bool   `json:"enableFund"`
	EnablePushNews         bool   `json:"enablePushNews"`
	EnableOnlyPushRedNews  bool   `json:"enableOnlyPushRedNews"`
	SponsorCode            string `json:"sponsorCode"`
	HttpProxy              string `json:"httpProxy"`
	HttpProxyEnabled       bool   `json:"httpProxyEnabled"`
	EnableAgent   bool   `json:"enableAgent"`
	QgqpBId       string `json:"qgqpBId" gorm:"column:qgqp_b_id"`
	IwencaiApiKey string `json:"iwencaiApiKey" gorm:"column:iwencai_api_key"`
	EmApiKey      string `json:"emApiKey" gorm:"column:em_api_key"`
	// DeepSeekSearchApiKey DeepSeek 联网搜索/网页抓取 API Key（api.deepseek.com），
	// 为 Agent 的 WebSearch/WebFetch 工具提供鉴权，按次计费。
	DeepSeekSearchApiKey string `json:"deepSeekSearchApiKey" gorm:"column:deepseek_search_api_key"`
	WindowWidth          int    `json:"windowWidth"`
	WindowHeight         int    `json:"windowHeight"`
	// EnableLLMRanking AI 增强选股（D2 LLM 二次排序）开关；nil = 默认开。
	EnableLLMRanking *bool `json:"enableLlmRanking" gorm:"column:enable_llm_ranking"`
	// Kronos K线预测（可选增强，默认关闭；服务由 go-stock 托管拉起）
	KronosEnable     bool    `json:"kronosEnable" gorm:"column:kronos_enable"`
	KronosPythonPath string  `json:"kronosPythonPath" gorm:"column:kronos_python_path"`
	KronosPort       int     `json:"kronosPort" gorm:"column:kronos_port"`
	KronosModel      string  `json:"kronosModel" gorm:"column:kronos_model"`
	KronosDevice     string  `json:"kronosDevice" gorm:"column:kronos_device"`
	KronosT          float64 `json:"kronosT" gorm:"column:kronos_t"`
	KronosTopP       float64 `json:"kronosTopP" gorm:"column:kronos_top_p"`
	KronosPredLen    int     `json:"kronosPredLen" gorm:"column:kronos_pred_len"`
	KronosSampleCnt  int     `json:"kronosSampleCnt" gorm:"column:kronos_sample_cnt"`
	KronosLazyStart  bool    `json:"kronosLazyStart" gorm:"column:kronos_lazy_start"`
	// KronosPickEnable 每日推荐启用 Kronos 预测因子（依赖 KronosEnable）
	KronosPickEnable bool `json:"kronosPickEnable" gorm:"column:kronos_pick_enable"`
	// free-stockdb 本地 A 股数据引擎（Router 优先源，7899 HTTP）
	FreeStockDBEnable    bool   `json:"freeStockDBEnable" gorm:"column:free_stock_db_enable"`
	FreeStockDBPath      string `json:"freeStockDBPath" gorm:"column:free_stock_db_path"`
	FreeStockDBAddr      string `json:"freeStockDBAddr" gorm:"column:free_stock_db_addr"`
	FreeStockDBAutoStart bool   `json:"freeStockDBAutoStart" gorm:"column:free_stock_db_auto_start"`
	// K 线自动增量同步：交易时段对关注列表定时尾部补拉 + 盘后结算，
	// 配合图表 store-first 读取实现"自动拉取 + 增量更新"。
	KLineAutoSyncEnable          bool `json:"klineAutoSyncEnable" gorm:"column:kline_auto_sync_enable"`
	KLineAutoSyncIntervalMinutes int  `json:"klineAutoSyncIntervalMinutes" gorm:"column:kline_auto_sync_interval_minutes"` // 0 = 默认 5 分钟
	// DisabledDataSources 被用户关闭的数据源 Name 清单（逗号分隔），运行时生效。
	DisabledDataSources string `json:"disabledDataSources" gorm:"column:disabled_data_sources"`
}

func (receiver Settings) TableName() string {
	return "settings"
}

type AIConfig struct {
	ID               uint    `gorm:"primarykey"`
	CreatedAt        time.Time
	UpdatedAt        time.Time
	Name             string  `json:"name"`
	BaseUrl          string  `json:"baseUrl"`
	ApiKey           string  `json:"apiKey" `
	ModelName        string  `json:"modelName"`
	MaxTokens        int     `json:"maxTokens"`
	Temperature      float64 `json:"temperature"`
	TimeOut          int     `json:"timeOut"`
	HttpProxy        string  `json:"httpProxy"`
	HttpProxyEnabled bool    `json:"httpProxyEnabled"`
	SessionId        string  `json:"sessionId" gorm:"index;size:64"`
	Thinking         bool    `json:"thinking"`
	DeepModelName    string  `json:"deepModelName"`  // 深度推理模型名称（quick/deep 分层时使用）
}

func (AIConfig) TableName() string {
	return "ai_config"
}

type SettingConfig struct {
	*Settings
	AiConfigs []*AIConfig `json:"aiConfigs"`
}

func (c *SettingConfig) GetAIConfigThinking(aiConfigId int) bool {
	if aiConfigId <= 0 && len(c.AiConfigs) > 0 {
		return c.AiConfigs[0].Thinking
	}
	for _, cfg := range c.AiConfigs {
		if int(cfg.ID) == aiConfigId {
			return cfg.Thinking
		}
	}
	return false
}

type SettingsApi struct {
	Config *SettingConfig
}

func NewSettingsApi() *SettingsApi {
	return &SettingsApi{
		Config: GetSettingConfig(),
	}
}

func (s *SettingsApi) Export() string {
	d, _ := json.MarshalIndent(s.Config, "", "    ")
	return string(d)
}

func UpdateConfig(s *SettingConfig) string {
	if s.Settings == nil {
		return "保存失败: 配置数据为空"
	}
	count := int64(0)
	db.Dao.Model(&Settings{}).Count(&count)
	if count > 0 {
		result := db.Dao.Model(&Settings{}).Where("id=?", s.ID).Updates(map[string]any{
			"local_push_enable": s.LocalPushEnable,
			"ding_push_enable":  s.DingPushEnable,
			"ding_robot":        s.DingRobot,
			// 企业微信推送
			"wechat_push_enable": s.WechatPushEnable,
			"wechat_robot":       s.WechatRobot,
			// 飞书推送
			"feishu_push_enable": s.FeishuPushEnable,
			"feishu_robot":       s.FeishuRobot,
			// Telegram 推送
			"telegram_push_enable": s.TelegramPushEnable,
			"telegram_bot_token":   s.TelegramBotToken,
			"telegram_chat_id":     s.TelegramChatID,
			// 邮件推送
			"email_push_enable":          s.EmailPushEnable,
			"email_smtp_host":            s.EmailSmtpHost,
			"email_smtp_port":            s.EmailSmtpPort,
			"email_smtp_user":            s.EmailSmtpUser,
			"email_smtp_pass":            s.EmailSmtpPass,
			"email_to":                   s.EmailTo,
			"update_basic_info_on_start": s.UpdateBasicInfoOnStart,
			"refresh_interval":           s.RefreshInterval,
			"open_ai_enable":             s.OpenAiEnable,
			"tushare_token":              s.TushareToken,
			"tushare_history_adjusted":   s.TushareHistoryAdjusted,
			"prompt":                     s.Prompt,
			"check_update":               s.CheckUpdate,
			"update_channel":             s.UpdateChannel,
			"question_template":          s.QuestionTemplate,
			"crawl_time_out":             s.CrawlTimeOut,
			"k_days":                     s.KDays,
			"enable_danmu":               s.EnableDanmu,
			"browser_path":               s.BrowserPath,
			"enable_news":                s.EnableNews,
			"dark_theme":                 s.DarkTheme,
			"enable_fund":                s.EnableFund,
			"enable_push_news":           s.EnablePushNews,
			"enable_only_push_red_news":  s.EnableOnlyPushRedNews,
			"sponsor_code":               s.SponsorCode,
			"http_proxy":                 s.HttpProxy,
			"http_proxy_enabled":         s.HttpProxyEnabled,
			"enable_agent":               s.EnableAgent,
			"qgqp_b_id":                  s.QgqpBId,
			"iwencai_api_key":            s.IwencaiApiKey,
			"em_api_key":                 s.EmApiKey,
			"deepseek_search_api_key":    s.DeepSeekSearchApiKey,
			"window_width":               s.WindowWidth,
			"window_height":              s.WindowHeight,
			"enable_llm_ranking":         s.EnableLLMRanking,
			"kronos_enable":              s.KronosEnable,
			"kronos_python_path":         s.KronosPythonPath,
			"kronos_port":                s.KronosPort,
			"kronos_model":               s.KronosModel,
			"kronos_device":              s.KronosDevice,
			"kronos_t":                   s.KronosT,
			"kronos_top_p":               s.KronosTopP,
			"kronos_pred_len":            s.KronosPredLen,
			"kronos_sample_cnt":          s.KronosSampleCnt,
			"kronos_lazy_start":          s.KronosLazyStart,
			"kronos_pick_enable":         s.KronosPickEnable,
			"free_stock_db_enable":      s.FreeStockDBEnable,
			"free_stock_db_path":        s.FreeStockDBPath,
			"free_stock_db_addr":        s.FreeStockDBAddr,
			"free_stock_db_auto_start":  s.FreeStockDBAutoStart,
			"kline_auto_sync_enable":    s.KLineAutoSyncEnable,
			"kline_auto_sync_interval_minutes": s.KLineAutoSyncIntervalMinutes,
			"disabled_data_sources":     s.DisabledDataSources,
		})
		if result.Error != nil {
			logger.SugaredLogger.Errorf("更新配置失败: %v", result.Error)
			return "保存失败: " + result.Error.Error()
		}

		err := updateAiConfigs(s.AiConfigs)
		if err != nil {
			logger.SugaredLogger.Errorf("更新AI模型服务配置失败: %v", err)
			return "更新AI模型服务配置失败: " + err.Error()
		}
	} else {
		result := db.Dao.Model(&Settings{}).Create(s.Settings)
		if result.Error != nil {
			logger.SugaredLogger.Error("创建配置失败:", result.Error)
			return "创建配置失败: " + result.Error.Error()
		}
		err := updateAiConfigs(s.AiConfigs)
		if err != nil {
			logger.SugaredLogger.Errorf("更新AI模型服务配置失败: %v", err)
			return "更新AI模型服务配置失败: " + err.Error()
		}
	}

	ConfigureFromSettings(s)

	return "保存成功！"
}

func updateAiConfigs(aiConfigs []*AIConfig) error {
	if len(aiConfigs) == 0 {
		err := db.Dao.Exec("DELETE FROM ai_config").Error
		if err != nil {
			return err
		}
		return db.Dao.Exec("DELETE FROM sqlite_sequence WHERE name='ai_config'").Error
	}
	// 仅收集大于 0 的 ID，用于识别已存在的配置；
	// ID<=0 视为“新配置”，强制走插入逻辑，避免多个 ID 为 0 的配置互相覆盖。
	var ids []uint
	lo.ForEach(aiConfigs, func(item *AIConfig, index int) {
		if item.ID > 0 {
			ids = append(ids, item.ID)
		}
	})
	var existAiConfigs []*AIConfig
	err := db.Dao.Model(&AIConfig{}).Select("id").Where("id in (?) ", ids).Find(&existAiConfigs).Error
	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}
	idMap := make(map[uint]bool)
	lo.ForEach(existAiConfigs, func(item *AIConfig, index int) {
		idMap[item.ID] = true
	})
	var addAiConfigs []*AIConfig
	var notDeleteIds []uint
	var e error
	lo.ForEach(aiConfigs, func(item *AIConfig, index int) {
		if e != nil {
			return
		}
		// ID<=0 一律视为新配置，走插入逻辑；否则根据是否已存在决定更新或新增
		if item.ID <= 0 || !idMap[item.ID] {
			addAiConfigs = append(addAiConfigs, item)
		} else {
			notDeleteIds = append(notDeleteIds, item.ID)
			e = db.Dao.Model(&AIConfig{}).Where("id=?", item.ID).Updates(map[string]interface{}{
					"name":               item.Name,
					"base_url":           item.BaseUrl,
					"api_key":            item.ApiKey,
					"model_name":         item.ModelName,
					"max_tokens":         item.MaxTokens,
					"temperature":        item.Temperature,
					"time_out":           item.TimeOut,
					"http_proxy":         item.HttpProxy,
					"http_proxy_enabled": item.HttpProxyEnabled,
					"session_id":         item.SessionId,
					"thinking":           item.Thinking,
					"deep_model_name":    item.DeepModelName,
				}).Error
			if e != nil {
				return
			}
		}
	})
	if e != nil {
		return e
	}
	//删除旧的配置
	if len(notDeleteIds) > 0 {
		err = db.Dao.Exec("DELETE FROM ai_config WHERE id NOT IN ?", notDeleteIds).Error
		if err != nil {
			return err
		}
	}
	//logger.SugaredLogger.Infof("更新aiConfigs +%d", len(addAiConfigs))
	//批量新增的配置
	err = db.Dao.CreateInBatches(addAiConfigs, len(addAiConfigs)).Error
	return err
}

// GetSettingConfigSafe returns the stored settings, or an empty config when
// the database is not initialized (unit tests, early startup). Plain
// GetSettingConfig panics on nil db.Dao.
func GetSettingConfigSafe() *SettingConfig {
	if db.Dao == nil {
		return &SettingConfig{Settings: &Settings{CrawlTimeOut: 60}}
	}
	return GetSettingConfig()
}

func GetSettingConfig() *SettingConfig {
	// Nil-DB guard: callers exist on paths that can run before DB init or in
	// unit tests (TDX clients, tool registries, HTTP client config). An empty
	// config is always safer than a panic here.
	if db.Dao == nil {
		// Embedded *Settings must be non-nil or promoted-field access
		// (cfg.CrawlTimeOut etc.) panics on the empty config.
		return &SettingConfig{Settings: &Settings{CrawlTimeOut: 60}}
	}
	// AutoMigrate 保证新列存在（settings 表历史上由 map 更新创建，列缺失时 First 会报错）
	if err := db.Dao.AutoMigrate(&Settings{}); err != nil {
		logger.SugaredLogger.Warnf("settings AutoMigrate failed: %v", err)
	}
	settingConfig := &SettingConfig{}
	settings := &Settings{}
	aiConfigs := make([]*AIConfig, 0)
	// 处理数据库查询可能返回的空结果
	result := db.Dao.Model(&Settings{}).First(settings)
	if settings.OpenAiEnable {
		// 处理AI配置查询可能出现的错误
		result = db.Dao.Model(&AIConfig{}).Find(&aiConfigs)
		if result.Error != nil {
			logger.SugaredLogger.Error("查询AI配置失败:", result.Error)
		} else if len(aiConfigs) > 0 {
			lo.ForEach(aiConfigs, func(item *AIConfig, index int) {
				if item.TimeOut <= 0 {
					item.TimeOut = 60 * 5
				}
			})
		} else {
			// 首次启动：自动创建默认 DeepSeek 配置
			defaultConfig := &AIConfig{
				Name:             "DeepSeek 默认",
				BaseUrl:          "https://api.deepseek.com",
				ModelName:        "deepseek-chat",
				MaxTokens:        8192,
				Temperature:      0.7,
				TimeOut:          300,
				HttpProxyEnabled: false,
			}
			if err := db.Dao.Create(defaultConfig).Error; err != nil {
				logger.SugaredLogger.Errorf("创建默认 DeepSeek 配置失败: %v", err)
			} else {
				aiConfigs = append(aiConfigs, defaultConfig)
				logger.SugaredLogger.Info("已创建默认 DeepSeek AI 配置")
			}
		}
		if settings.CrawlTimeOut <= 0 {
			settings.CrawlTimeOut = 60
		}
		if settings.KDays < 30 {
			settings.KDays = 60
		}
	}
	if settings.BrowserPath == "" {
		settings.BrowserPath, _ = CheckBrowser()
	}
	if settings.BrowserPoolSize <= 0 {
		settings.BrowserPoolSize = 1
	}
	settings.EnableAgent = false
	applyKronosDefaults(settings)

	settingConfig.Settings = settings
	settingConfig.AiConfigs = aiConfigs

	return settingConfig
}
