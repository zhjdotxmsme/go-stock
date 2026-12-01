package khunter

import (
	"encoding/json"
	"fmt"
	"sort"
	"strings"
	"sync"
	"time"

	"go-stock/backend/data"
	"go-stock/backend/data/khunter/scorer"
	"go-stock/backend/db"
	"go-stock/backend/logger"
	"go-stock/backend/models"
	"go-stock/backend/stockcode"
)

// sectorRankCache 板块涨幅排名缓存（每日更新一次）
var sectorRankCache struct {
	sync.RWMutex
	date  string
	ranks map[string]int // 板块名称 -> 涨幅排名（1-based）
}

// fetchSectorRank 从东财获取板块涨幅排名（行业+概念）
// 返回 map[板块名称]排名（1-based，涨幅越高排名越前）
func fetchSectorRank() map[string]int {
	sectorRankCache.RLock()
	if sectorRankCache.date == time.Now().Format("2006-01-02") && sectorRankCache.ranks != nil {
		defer sectorRankCache.RUnlock()
		return sectorRankCache.ranks
	}
	sectorRankCache.RUnlock()

	sectorRankCache.Lock()
	defer sectorRankCache.Unlock()

	// 双重检查
	if sectorRankCache.date == time.Now().Format("2006-01-02") && sectorRankCache.ranks != nil {
		return sectorRankCache.ranks
	}

	ranks := make(map[string]int)
	// 行业板块 fs=m:90+s:4，概念板块 fs=m:90+t:3
	for _, fs := range []string{"m:90+s:4", "m:90+t:3"} {
		url := fmt.Sprintf("https://push2.eastmoney.com/api/qt/clist/get?pn=1&pz=500&po=1&np=1&fltt=2&invt=2&fid=f3&fs=%s&fields=f12,f14,f3", fs)
		resp, err := data.CreateHTTPClientWithTimeout(30*time.Second).R().
			SetHeader("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36").
			SetHeader("Referer", "https://quote.eastmoney.com/").
			Get(url)
		if err != nil {
			logger.SugaredLogger.Warnf("khunter 板块涨幅排名获取失败 %s: %v", fs, err)
			continue
		}
		var result struct {
			Rc   int `json:"rc"`
			Data struct {
				Diff []struct {
					F12 string  `json:"f12"` // 板块代码
					F14 string  `json:"f14"` // 板块名称
					F3  float64 `json:"f3"`  // 涨跌幅
				} `json:"diff"`
			} `json:"data"`
		}
		if err := json.Unmarshal(resp.Body(), &result); err != nil {
			logger.SugaredLogger.Warnf("khunter 板块涨幅排名解析失败 %s: %v", fs, err)
			continue
		}
		if result.Rc != 0 || len(result.Data.Diff) == 0 {
			continue
		}
		// 按涨跌幅排序（降序）
		sort.Slice(result.Data.Diff, func(i, j int) bool {
			return result.Data.Diff[i].F3 > result.Data.Diff[j].F3
		})
		for i, item := range result.Data.Diff {
			if item.F14 != "" {
				ranks[item.F14] = i + 1 // 1-based 排名
			}
		}
	}

	sectorRankCache.date = time.Now().Format("2006-01-02")
	sectorRankCache.ranks = ranks
	logger.SugaredLogger.Infof("khunter 板块涨幅排名更新: %d 个板块", len(ranks))
	return ranks
}

// fetchSectorInputs 装配个股板块输入：行业+概念归属 × 对应板块最新资金流快照
func fetchSectorInputs(code string) []scorer.SectorInput {
	// all_stock_info.sec_uri_tycode 存 6 位裸代码（gorm 对 SECURITYCODE 的列命名），
	// 入参是内部格式（sz300780），需取纯代码，否则永远查空导致板块维度恒退化 50 分
	pure := stockcode.PureCode(code)
	if pure == "" {
		pure = code
	}
	var info models.AllStockInfo
	if err := db.Dao.Where("sec_uri_tycode = ?", pure).First(&info).Error; err != nil {
		return nil
	}
	names := []string{}
	if info.INDUSTRY != "" {
		names = append(names, info.INDUSTRY)
	}
	// CONCEPT 列存 JSON 数组字符串（如 ["工业母机","机器人概念"]），
	// 先按 JSON 解析；非 JSON 时回退逗号分隔，避免板块名带引号括号
	var concepts []string
	if err := json.Unmarshal([]byte(info.CONCEPT), &concepts); err != nil {
		concepts = strings.Split(info.CONCEPT, ",")
	}
	for _, c := range concepts {
		if c = strings.TrimSpace(c); c != "" {
			names = append(names, c)
		}
	}
	// 获取板块涨幅排名
	ranks := fetchSectorRank()
	var out []scorer.SectorInput
	seen := map[string]bool{}
	for _, name := range names {
		if seen[name] {
			continue
		}
		seen[name] = true
		in := scorer.SectorInput{Name: name, PctRank: 0}
		if rank, ok := ranks[name]; ok {
			in.PctRank = rank
		}
		var bk models.BKFundFlow
		if err := db.Dao.Where("name = ?", name).Order("snap_time DESC").First(&bk).Error; err == nil {
			in.NetInflow = bk.NetInflow
		} else {
			var cf models.ConceptFundFlow
			if err := db.Dao.Where("name = ?", name).Order("snap_time DESC").First(&cf).Error; err == nil {
				in.NetInflow = cf.NetInflow
			}
		}
		out = append(out, in)
	}
	return out
}

// fetchAndSnapshotSectorInputs 实时模式专用：装配板块输入先落时点快照再返回评分输入。
// 落库失败只记日志，不阻断评分。
func fetchAndSnapshotSectorInputs(repo *Repo, code, availableDate string) []scorer.SectorInput {
	sectors := fetchSectorInputs(code)
	payload, err := json.Marshal(sectors)
	if err != nil {
		logger.SugaredLogger.Warnf("khunter 板块快照序列化失败 %s: %v", code, err)
		return sectors
	}
	row := models.KhunterSectorSnapshot{Code: code, AvailableDate: availableDate, Payload: string(payload)}
	if err := repo.UpsertSectorSnapshot(&row); err != nil {
		logger.SugaredLogger.Warnf("khunter 板块快照落库失败 %s@%s: %v", code, availableDate, err)
	}
	return sectors
}

// loadSectorInputsAsOf 研究模式读取时点板块快照并解码；
// 缺快照（或快照为空）返回 ErrSnapshotUnavailable，禁止调用最新接口补缺。
func loadSectorInputsAsOf(repo *Repo, code, asOfDate string) ([]scorer.SectorInput, error) {
	row, err := repo.GetSectorSnapshotAsOf(code, asOfDate)
	if err != nil {
		return nil, err
	}
	var sectors []scorer.SectorInput
	if err := json.Unmarshal([]byte(row.Payload), &sectors); err != nil {
		return nil, fmt.Errorf("板块快照解析失败 %s@%s: %w", code, row.AvailableDate, err)
	}
	if len(sectors) == 0 {
		return nil, fmt.Errorf("%w: %s@%s 板块快照为空", ErrSnapshotUnavailable, code, row.AvailableDate)
	}
	return sectors, nil
}
