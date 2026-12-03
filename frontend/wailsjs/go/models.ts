export namespace analysis {
	
	export class AnalysisCenterStatus {
	    kronosStatus: string;
	    lastRun?: models.KhunterRunSummary;
	    pendingObservations: number;
	    factorEnabled: boolean;
	
	    static createFrom(source: any = {}) {
	        return new AnalysisCenterStatus(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.kronosStatus = source["kronosStatus"];
	        this.lastRun = this.convertValues(source["lastRun"], models.KhunterRunSummary);
	        this.pendingObservations = source["pendingObservations"];
	        this.factorEnabled = source["factorEnabled"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class RecommendRow {
	    code: string;
	    name: string;
	    signalDate: string;
	    status: string;
	    dataStatus: string;
	    rejectReason?: string;
	    score: number;
	    factorScore?: number;
	    factorWeight?: number;
	    blendedScore: number;
	    hasFactor: boolean;
	    degraded: boolean;
	    degradedReason?: string;
	
	    static createFrom(source: any = {}) {
	        return new RecommendRow(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.signalDate = source["signalDate"];
	        this.status = source["status"];
	        this.dataStatus = source["dataStatus"];
	        this.rejectReason = source["rejectReason"];
	        this.score = source["score"];
	        this.factorScore = source["factorScore"];
	        this.factorWeight = source["factorWeight"];
	        this.blendedScore = source["blendedScore"];
	        this.hasFactor = source["hasFactor"];
	        this.degraded = source["degraded"];
	        this.degradedReason = source["degradedReason"];
	    }
	}
	
	export class PipelineStep {
	    key: string;
	    label: string;
	    description: string;
	
	    static createFrom(source: any = {}) {
	        return new PipelineStep(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.key = source["key"];
	        this.label = source["label"];
	        this.description = source["description"];
	    }
	}
	
	export class PipelineStatus {
	    running: boolean;
	    step: string;
	    message: string;
	    error: string;
	
	    static createFrom(source: any = {}) {
	        return new PipelineStatus(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.running = source["running"];
	        this.step = source["step"];
	        this.message = source["message"];
	        this.error = source["error"];
	    }
	}
	
	export class PipelineKlineBar {
	    date: string;
	    open: number;
	    high: number;
	    low: number;
	    close: number;
	    volume: number;
	
	    static createFrom(source: any = {}) {
	        return new PipelineKlineBar(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.open = source["open"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.close = source["close"];
	        this.volume = source["volume"];
	    }
	}
	
	export class PipelineForecast {
	    direction: string;
	    changePct: number;
	    predEnd: number;
	    predHigh: number;
	    predLow: number;
	    confidence: number;
	    predLen: number;
	
	    static createFrom(source: any = {}) {
	        return new PipelineForecast(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.direction = source["direction"];
	        this.changePct = source["changePct"];
	        this.predEnd = source["predEnd"];
	        this.predHigh = source["predHigh"];
	        this.predLow = source["predLow"];
	        this.confidence = source["confidence"];
	        this.predLen = source["predLen"];
	    }
	}
	
	export class PipelineTechDetail {
	    trend: string;
	    volume: string;
	    position: string;
	    momentum: string;
	    sections: Array<{title: string, text: string}>;
	
	    static createFrom(source: any = {}) {
	        return new PipelineTechDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.trend = source["trend"];
	        this.volume = source["volume"];
	        this.position = source["position"];
	        this.momentum = source["momentum"];
	        this.sections = source["sections"];
	    }
	}
	
	export class PipelineFactorDetail {
	    factorScore: number;
	    weight: number;
	    contribution: number;
	    rank: number;
	    total: number;
	    degradedReason?: string;
	
	    static createFrom(source: any = {}) {
	        return new PipelineFactorDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.factorScore = source["factorScore"];
	        this.weight = source["weight"];
	        this.contribution = source["contribution"];
	        this.rank = source["rank"];
	        this.total = source["total"];
	        this.degradedReason = source["degradedReason"];
	    }
	}
	
	export class PipelineAIDetail {
	    forecast?: PipelineForecast;
	    factorScore: number;
	    degraded: boolean;
	    degradedReason?: string;
	
	    static createFrom(source: any = {}) {
	        return new PipelineAIDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.forecast = this.convertValues(source["forecast"], PipelineForecast);
	        this.factorScore = source["factorScore"];
	        this.degraded = source["degraded"];
	        this.degradedReason = source["degradedReason"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class PipelineDetail {
	    code: string;
	    name: string;
	    tech?: PipelineTechDetail;
	    factor?: PipelineFactorDetail;
	    ai?: PipelineAIDetail;
	    klineBars?: PipelineKlineBar[];
	
	    static createFrom(source: any = {}) {
	        return new PipelineDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.tech = this.convertValues(source["tech"], PipelineTechDetail);
	        this.factor = this.convertValues(source["factor"], PipelineFactorDetail);
	        this.ai = this.convertValues(source["ai"], PipelineAIDetail);
	        this.klineBars = this.convertValues(source["klineBars"], PipelineKlineBar);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class PipelineResult {
	    tradeDate: string;
	    steps: PipelineStep[];
	    rows: RecommendRow[];
	    status: PipelineStatus;
	
	    static createFrom(source: any = {}) {
	        return new PipelineResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.tradeDate = source["tradeDate"];
	        this.steps = this.convertValues(source["steps"], PipelineStep);
	        this.rows = this.convertValues(source["rows"], RecommendRow);
	        this.status = this.convertValues(source["status"], PipelineStatus);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

	export class RecommendTrackingDay {
	    date: string;
	    close: number;
	    pctBuy: number;
	    pctSell: number;

	    static createFrom(source: any = {}) {
	        return new RecommendTrackingDay(source);
	    }

	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.close = source["close"];
	        this.pctBuy = source["pctBuy"];
	        this.pctSell = source["pctSell"];
	    }
	}
	export class RecommendTrackingRow {
	    code: string;
	    name: string;
	    signalDate: string;
	    status: string;
	    score: number;
	    buyRef: number;
	    sellRef: number;
	    entryActual: number;
	    stopActual: number;
	    enterDate?: string;
	    latestDate?: string;
	    latestClose: number;
	    latestPctBuy: number;
	    maxHigh: number;
	    minLow: number;
	    maxPctBuy: number;
	    minPctBuy: number;
	    touchedBuy: boolean;
	    brokeSell: boolean;
	    touchedBuyDate?: string;
	    brokeSellDate?: string;
	    trackedDays: number;
	    days: RecommendTrackingDay[];

	    static createFrom(source: any = {}) {
	        return new RecommendTrackingRow(source);
	    }

	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.signalDate = source["signalDate"];
	        this.status = source["status"];
	        this.score = source["score"];
	        this.buyRef = source["buyRef"];
	        this.sellRef = source["sellRef"];
	        this.entryActual = source["entryActual"];
	        this.stopActual = source["stopActual"];
	        this.enterDate = source["enterDate"];
	        this.latestDate = source["latestDate"];
	        this.latestClose = source["latestClose"];
	        this.latestPctBuy = source["latestPctBuy"];
	        this.maxHigh = source["maxHigh"];
	        this.minLow = source["minLow"];
	        this.maxPctBuy = source["maxPctBuy"];
	        this.minPctBuy = source["minPctBuy"];
	        this.touchedBuy = source["touchedBuy"];
	        this.brokeSell = source["brokeSell"];
	        this.touchedBuyDate = source["touchedBuyDate"];
	        this.brokeSellDate = source["brokeSellDate"];
	        this.trackedDays = source["trackedDays"];
	        this.days = this.convertValues(source["days"], RecommendTrackingDay);
	    }

	    convertValues(a: any, classs: any, asMap: boolean = false): any {
	        if (!a) {
	            return a;
	        }
	        if (a.slice && a.map) {
	            return (a as any[]).map(elem => this.convertValues(elem, classs));
	        } else if ("object" === typeof a) {
	            if (asMap) {
	                for (const key of Object.keys(a)) {
	                    a[key] = new classs(a[key]);
	                }
	                return a;
	            }
	            return new classs(a);
	        }
	        return a;
	    }
	}

}

export namespace backtest {

	export class Result {
	    StockCode: string;
	    SignalDate: string;
	    EntryPrice: number;
	    ExitPrice: number;
	    ExitDate: string;
	    HoldingDays: number;
	    TotalReturn: number;
	    MaxDrawdown: number;
	    BenchmarkReturn: number;
	    Alpha: number;
	    Win: boolean;
	    SlippageWarning: string;
	    dailyValues: number[];
	    benchmarkValues: number[];
	
	    static createFrom(source: any = {}) {
	        return new Result(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.StockCode = source["StockCode"];
	        this.SignalDate = source["SignalDate"];
	        this.EntryPrice = source["EntryPrice"];
	        this.ExitPrice = source["ExitPrice"];
	        this.ExitDate = source["ExitDate"];
	        this.HoldingDays = source["HoldingDays"];
	        this.TotalReturn = source["TotalReturn"];
	        this.MaxDrawdown = source["MaxDrawdown"];
	        this.BenchmarkReturn = source["BenchmarkReturn"];
	        this.Alpha = source["Alpha"];
	        this.Win = source["Win"];
	        this.SlippageWarning = source["SlippageWarning"];
	        this.dailyValues = source["dailyValues"];
	        this.benchmarkValues = source["benchmarkValues"];
	    }
	}
	export class BatchResult {
	    TotalTrades: number;
	    WinCount: number;
	    LossCount: number;
	    WinRate: number;
	    AvgReturn: number;
	    TotalReturn: number;
	    AvgHoldingDays: number;
	    MaxDrawdown: number;
	    SharpeRatio: number;
	    Results: Result[];
	
	    static createFrom(source: any = {}) {
	        return new BatchResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.TotalTrades = source["TotalTrades"];
	        this.WinCount = source["WinCount"];
	        this.LossCount = source["LossCount"];
	        this.WinRate = source["WinRate"];
	        this.AvgReturn = source["AvgReturn"];
	        this.TotalReturn = source["TotalReturn"];
	        this.AvgHoldingDays = source["AvgHoldingDays"];
	        this.MaxDrawdown = source["MaxDrawdown"];
	        this.SharpeRatio = source["SharpeRatio"];
	        this.Results = this.convertValues(source["Results"], Result);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KLineHistoryItem {
	    id: number;
	    stockCode: string;
	    stockName: string;
	    period: string;
	    tradeDate: string;
	    adjusted: boolean;
	    open: number;
	    high: number;
	    low: number;
	    close: number;
	    volume: number;
	    amount: number;
	
	    static createFrom(source: any = {}) {
	        return new KLineHistoryItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.period = source["period"];
	        this.tradeDate = source["tradeDate"];
	        this.adjusted = source["adjusted"];
	        this.open = source["open"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.close = source["close"];
	        this.volume = source["volume"];
	        this.amount = source["amount"];
	    }
	}
	export class KLineHistoryPageData {
	    list: KLineHistoryItem[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new KLineHistoryPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], KLineHistoryItem);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ObjectiveConfig {
	    sharpeWeight: number;
	    winRateWeight: number;
	    returnWeight: number;
	    drawdownPenalty: number;
	
	    static createFrom(source: any = {}) {
	        return new ObjectiveConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.sharpeWeight = source["sharpeWeight"];
	        this.winRateWeight = source["winRateWeight"];
	        this.returnWeight = source["returnWeight"];
	        this.drawdownPenalty = source["drawdownPenalty"];
	    }
	}
	export class ParamRange {
	    name: string;
	    values: number[];
	
	    static createFrom(source: any = {}) {
	        return new ParamRange(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.values = source["values"];
	    }
	}
	export class ParamSpace {
	    ranges: ParamRange[];
	
	    static createFrom(source: any = {}) {
	        return new ParamSpace(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ranges = this.convertValues(source["ranges"], ParamRange);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class OptimizationInput {
	    stockCode: string;
	    startDate: string;
	    endDate: string;
	    period: string;
	    adjusted: boolean;
	    entryPrice: number;
	    paramSpace: ParamSpace;
	    objective: ObjectiveConfig;
	    topN: number;
	
	    static createFrom(source: any = {}) {
	        return new OptimizationInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.startDate = source["startDate"];
	        this.endDate = source["endDate"];
	        this.period = source["period"];
	        this.adjusted = source["adjusted"];
	        this.entryPrice = source["entryPrice"];
	        this.paramSpace = this.convertValues(source["paramSpace"], ParamSpace);
	        this.objective = this.convertValues(source["objective"], ObjectiveConfig);
	        this.topN = source["topN"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class OptimizationResult {
	    params: Record<string, number>;
	    winRate: number;
	    avgReturn: number;
	    totalReturn: number;
	    sharpeRatio: number;
	    maxDrawdown: number;
	    totalTrades: number;
	    objectiveScore: number;
	
	    static createFrom(source: any = {}) {
	        return new OptimizationResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.params = source["params"];
	        this.winRate = source["winRate"];
	        this.avgReturn = source["avgReturn"];
	        this.totalReturn = source["totalReturn"];
	        this.sharpeRatio = source["sharpeRatio"];
	        this.maxDrawdown = source["maxDrawdown"];
	        this.totalTrades = source["totalTrades"];
	        this.objectiveScore = source["objectiveScore"];
	    }
	}
	
	
	
	export class SyncTaskItem {
	    stockCode: string;
	    period: string;
	    status: string;
	    progress: number;
	    errorMsg: string;
	
	    static createFrom(source: any = {}) {
	        return new SyncTaskItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.period = source["period"];
	        this.status = source["status"];
	        this.progress = source["progress"];
	        this.errorMsg = source["errorMsg"];
	    }
	}
	export class SyncProgressSummary {
	    pending: number;
	    running: number;
	    done: number;
	    failed: number;
	    partial: number;
	
	    static createFrom(source: any = {}) {
	        return new SyncProgressSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.pending = source["pending"];
	        this.running = source["running"];
	        this.done = source["done"];
	        this.failed = source["failed"];
	        this.partial = source["partial"];
	    }
	}
	export class SyncProgressData {
	    summary: SyncProgressSummary;
	    tasks: SyncTaskItem[];
	    hiddenTasks: number;
	
	    static createFrom(source: any = {}) {
	        return new SyncProgressData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.summary = this.convertValues(source["summary"], SyncProgressSummary);
	        this.tasks = this.convertValues(source["tasks"], SyncTaskItem);
	        this.hiddenTasks = source["hiddenTasks"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	

}

export namespace data {
	
	export class AIConfig {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    name: string;
	    baseUrl: string;
	    apiKey: string;
	    modelName: string;
	    maxTokens: number;
	    temperature: number;
	    timeOut: number;
	    httpProxy: string;
	    httpProxyEnabled: boolean;
	    sessionId: string;
	    thinking: boolean;
	    deepModelName: string;
	
	    static createFrom(source: any = {}) {
	        return new AIConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.name = source["name"];
	        this.baseUrl = source["baseUrl"];
	        this.apiKey = source["apiKey"];
	        this.modelName = source["modelName"];
	        this.maxTokens = source["maxTokens"];
	        this.temperature = source["temperature"];
	        this.timeOut = source["timeOut"];
	        this.httpProxy = source["httpProxy"];
	        this.httpProxyEnabled = source["httpProxyEnabled"];
	        this.sessionId = source["sessionId"];
	        this.thinking = source["thinking"];
	        this.deepModelName = source["deepModelName"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class DailyCount {
	    date: string;
	    count: number;
	
	    static createFrom(source: any = {}) {
	        return new DailyCount(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.count = source["count"];
	    }
	}
	export class SectorStat {
	    bkName: string;
	    count: number;
	
	    static createFrom(source: any = {}) {
	        return new SectorStat(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.bkName = source["bkName"];
	        this.count = source["count"];
	    }
	}
	export class ModelStat {
	    modelName: string;
	    winRate: number;
	    avgReturn: number;
	    count: number;
	
	    static createFrom(source: any = {}) {
	        return new ModelStat(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.modelName = source["modelName"];
	        this.winRate = source["winRate"];
	        this.avgReturn = source["avgReturn"];
	        this.count = source["count"];
	    }
	}
	export class AiRecommendStats {
	    byModel: ModelStat[];
	    bySector: SectorStat[];
	    dailyCount: DailyCount[];
	
	    static createFrom(source: any = {}) {
	        return new AiRecommendStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.byModel = this.convertValues(source["byModel"], ModelStat);
	        this.bySector = this.convertValues(source["bySector"], SectorStat);
	        this.dailyCount = this.convertValues(source["dailyCount"], DailyCount);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AllStockInfoPageData {
	    list: models.AllStockInfo[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new AllStockInfoPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], models.AllStockInfo);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AllStockInfoQuery {
	    page: number;
	    pageSize: number;
	    securityCode: string;
	    securityName: string;
	    market: string;
	    industry: string;
	    concept: string;
	    minPrice: string;
	    maxPrice: string;
	    minChange: string;
	    maxChange: string;
	    searchKeyWord: string;
	
	    static createFrom(source: any = {}) {
	        return new AllStockInfoQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.securityCode = source["securityCode"];
	        this.securityName = source["securityName"];
	        this.market = source["market"];
	        this.industry = source["industry"];
	        this.concept = source["concept"];
	        this.minPrice = source["minPrice"];
	        this.maxPrice = source["maxPrice"];
	        this.minChange = source["minChange"];
	        this.maxChange = source["maxChange"];
	        this.searchKeyWord = source["searchKeyWord"];
	    }
	}
	export class COTPnl {
	    product: string;
	    name: string;
	    net: number;
	    percent: number;
	    date: string;
	
	    static createFrom(source: any = {}) {
	        return new COTPnl(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.product = source["product"];
	        this.name = source["name"];
	        this.net = source["net"];
	        this.percent = source["percent"];
	        this.date = source["date"];
	    }
	}
	export class ChangeRankItem {
	    name: string;
	    code?: string;
	    count: number;
	    upCount: number;
	    downCount: number;
	
	    static createFrom(source: any = {}) {
	        return new ChangeRankItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.code = source["code"];
	        this.count = source["count"];
	        this.upCount = source["upCount"];
	        this.downCount = source["downCount"];
	    }
	}
	export class ChangeRankResult {
	    topStocks: ChangeRankItem[];
	    topIndustries: ChangeRankItem[];
	    topConcepts: ChangeRankItem[];
	
	    static createFrom(source: any = {}) {
	        return new ChangeRankResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.topStocks = this.convertValues(source["topStocks"], ChangeRankItem);
	        this.topIndustries = this.convertValues(source["topIndustries"], ChangeRankItem);
	        this.topConcepts = this.convertValues(source["topConcepts"], ChangeRankItem);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ChangeTypeDailyStats {
	    changeDate: string;
	    typeName: string;
	    count: number;
	
	    static createFrom(source: any = {}) {
	        return new ChangeTypeDailyStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.changeDate = source["changeDate"];
	        this.typeName = source["typeName"];
	        this.count = source["count"];
	    }
	}
	export class ChipBin {
	    price: number;
	    vol: number;
	    ratio: number;
	
	    static createFrom(source: any = {}) {
	        return new ChipBin(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.price = source["price"];
	        this.vol = source["vol"];
	        this.ratio = source["ratio"];
	    }
	}
	export class ChipDistributionResult {
	    stockCode: string;
	    days: number;
	    bins: number;
	    current: number;
	    avgCost: number;
	    medianCost: number;
	    costRange90: number[];
	    costRange70: number[];
	    concentration90: number;
	    concentration70: number;
	    profitRatio: number;
	    minPrice: number;
	    maxPrice: number;
	    sumVol: number;
	    items: ChipBin[];
	
	    static createFrom(source: any = {}) {
	        return new ChipDistributionResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.days = source["days"];
	        this.bins = source["bins"];
	        this.current = source["current"];
	        this.avgCost = source["avgCost"];
	        this.medianCost = source["medianCost"];
	        this.costRange90 = source["costRange90"];
	        this.costRange70 = source["costRange70"];
	        this.concentration90 = source["concentration90"];
	        this.concentration70 = source["concentration70"];
	        this.profitRatio = source["profitRatio"];
	        this.minPrice = source["minPrice"];
	        this.maxPrice = source["maxPrice"];
	        this.sumVol = source["sumVol"];
	        this.items = this.convertValues(source["items"], ChipBin);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class InventoryItem {
	    exchange: string;
	    product: string;
	    value: number;
	    unit: string;
	    change?: number;
	    date: string;
	
	    static createFrom(source: any = {}) {
	        return new InventoryItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.exchange = source["exchange"];
	        this.product = source["product"];
	        this.value = source["value"];
	        this.unit = source["unit"];
	        this.change = source["change"];
	        this.date = source["date"];
	    }
	}
	export class FuturesContractPanel {
	    code: string;
	    name: string;
	    price: number;
	    changePct: number;
	    volume: number;
	    openInterest: number;
	    oiChange?: number;
	    nearPrice: number;
	    farPrice: number;
	    carryPct: number;
	    carryOk: boolean;
	    atrPct: number;
	    atrOk: boolean;
	    season5y: number;
	    seasonOk: boolean;
	    seasonMonth: number;
	
	    static createFrom(source: any = {}) {
	        return new FuturesContractPanel(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.price = source["price"];
	        this.changePct = source["changePct"];
	        this.volume = source["volume"];
	        this.openInterest = source["openInterest"];
	        this.oiChange = source["oiChange"];
	        this.nearPrice = source["nearPrice"];
	        this.farPrice = source["farPrice"];
	        this.carryPct = source["carryPct"];
	        this.carryOk = source["carryOk"];
	        this.atrPct = source["atrPct"];
	        this.atrOk = source["atrOk"];
	        this.season5y = source["season5y"];
	        this.seasonOk = source["seasonOk"];
	        this.seasonMonth = source["seasonMonth"];
	    }
	}
	export class CommodityFuturesPanel {
	    contracts: FuturesContractPanel[];
	    goldSilverRatio?: number;
	    goldSilverPercentile?: number;
	    inventories: InventoryItem[];
	    cot: COTPnl[];
	    failed: string[];
	    fetchedAt: string;
	
	    static createFrom(source: any = {}) {
	        return new CommodityFuturesPanel(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.contracts = this.convertValues(source["contracts"], FuturesContractPanel);
	        this.goldSilverRatio = source["goldSilverRatio"];
	        this.goldSilverPercentile = source["goldSilverPercentile"];
	        this.inventories = this.convertValues(source["inventories"], InventoryItem);
	        this.cot = this.convertValues(source["cot"], COTPnl);
	        this.failed = source["failed"];
	        this.fetchedAt = source["fetchedAt"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class SignalBoardStats {
	    bull: number;
	    neutral: number;
	    bear: number;
	
	    static createFrom(source: any = {}) {
	        return new SignalBoardStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.bull = source["bull"];
	        this.neutral = source["neutral"];
	        this.bear = source["bear"];
	    }
	}
	export class SignalBoardRow {
	    code: string;
	    name: string;
	    market: string;
	    price: number;
	    trend?: string;
	    momentum?: string;
	    breakout?: string;
	    carry?: string;
	    oi?: string;
	    score: number;
	    verdict: string;
	    failed: boolean;
	
	    static createFrom(source: any = {}) {
	        return new SignalBoardRow(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.market = source["market"];
	        this.price = source["price"];
	        this.trend = source["trend"];
	        this.momentum = source["momentum"];
	        this.breakout = source["breakout"];
	        this.carry = source["carry"];
	        this.oi = source["oi"];
	        this.score = source["score"];
	        this.verdict = source["verdict"];
	        this.failed = source["failed"];
	    }
	}
	export class CommoditySignalBoard {
	    rows: SignalBoardRow[];
	    stats: SignalBoardStats;
	    fetchedAt: string;
	
	    static createFrom(source: any = {}) {
	        return new CommoditySignalBoard(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.rows = this.convertValues(source["rows"], SignalBoardRow);
	        this.stats = this.convertValues(source["stats"], SignalBoardStats);
	        this.fetchedAt = source["fetchedAt"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class DailyChangeStats {
	    changeDate: string;
	    totalCount: number;
	    upCount: number;
	    downCount: number;
	    limitUp: number;
	    limitDown: number;
	
	    static createFrom(source: any = {}) {
	        return new DailyChangeStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.changeDate = source["changeDate"];
	        this.totalCount = source["totalCount"];
	        this.upCount = source["upCount"];
	        this.downCount = source["downCount"];
	        this.limitUp = source["limitUp"];
	        this.limitDown = source["limitDown"];
	    }
	}
	
	export class DailyDimensionStats {
	    changeDate: string;
	    upCount: number;
	    downCount: number;
	    totalCount: number;
	
	    static createFrom(source: any = {}) {
	        return new DailyDimensionStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.changeDate = source["changeDate"];
	        this.upCount = source["upCount"];
	        this.downCount = source["downCount"];
	        this.totalCount = source["totalCount"];
	    }
	}
	export class FundBasic {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    code: string;
	    name: string;
	    fullName: string;
	    type: string;
	    establishment: string;
	    scale: string;
	    company: string;
	    manager: string;
	    rating: string;
	    trackingTarget: string;
	    netUnitValue?: number;
	    netUnitValueDate: string;
	    netEstimatedUnit?: number;
	    netEstimatedUnitTime: string;
	    netAccumulated?: number;
	    netGrowth1?: number;
	    netGrowth3?: number;
	    netGrowth6?: number;
	    netGrowth12?: number;
	    netGrowth36?: number;
	    netGrowth60?: number;
	    netGrowthYTD?: number;
	    netGrowthAll?: number;
	
	    static createFrom(source: any = {}) {
	        return new FundBasic(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.fullName = source["fullName"];
	        this.type = source["type"];
	        this.establishment = source["establishment"];
	        this.scale = source["scale"];
	        this.company = source["company"];
	        this.manager = source["manager"];
	        this.rating = source["rating"];
	        this.trackingTarget = source["trackingTarget"];
	        this.netUnitValue = source["netUnitValue"];
	        this.netUnitValueDate = source["netUnitValueDate"];
	        this.netEstimatedUnit = source["netEstimatedUnit"];
	        this.netEstimatedUnitTime = source["netEstimatedUnitTime"];
	        this.netAccumulated = source["netAccumulated"];
	        this.netGrowth1 = source["netGrowth1"];
	        this.netGrowth3 = source["netGrowth3"];
	        this.netGrowth6 = source["netGrowth6"];
	        this.netGrowth12 = source["netGrowth12"];
	        this.netGrowth36 = source["netGrowth36"];
	        this.netGrowth60 = source["netGrowth60"];
	        this.netGrowthYTD = source["netGrowthYTD"];
	        this.netGrowthAll = source["netGrowthAll"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class FollowedFund {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    code: string;
	    name: string;
	    netUnitValue?: number;
	    netUnitValueDate: string;
	    netEstimatedUnit?: number;
	    netEstimatedUnitTime: string;
	    netAccumulated?: number;
	    netEstimatedRate?: number;
	    netUnitValuePrev?: number;
	    netActualRate?: number;
	    premiumRate?: number;
	    shares?: number;
	    fundBasic: FundBasic;
	
	    static createFrom(source: any = {}) {
	        return new FollowedFund(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.netUnitValue = source["netUnitValue"];
	        this.netUnitValueDate = source["netUnitValueDate"];
	        this.netEstimatedUnit = source["netEstimatedUnit"];
	        this.netEstimatedUnitTime = source["netEstimatedUnitTime"];
	        this.netAccumulated = source["netAccumulated"];
	        this.netEstimatedRate = source["netEstimatedRate"];
	        this.netUnitValuePrev = source["netUnitValuePrev"];
	        this.netActualRate = source["netActualRate"];
	        this.premiumRate = source["premiumRate"];
	        this.shares = source["shares"];
	        this.fundBasic = this.convertValues(source["fundBasic"], FundBasic);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class FollowedFundPagedResult {
	    items: FollowedFund[];
	    totalCount: number;
	    pageIndex: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new FollowedFundPagedResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.items = this.convertValues(source["items"], FollowedFund);
	        this.totalCount = source["totalCount"];
	        this.pageIndex = source["pageIndex"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class Group {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    name: string;
	    sort: number;
	
	    static createFrom(source: any = {}) {
	        return new Group(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.name = source["name"];
	        this.sort = source["sort"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class GroupStock {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    stockCode: string;
	    groupId: number;
	    groupInfo: Group;
	
	    static createFrom(source: any = {}) {
	        return new GroupStock(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.stockCode = source["stockCode"];
	        this.groupId = source["groupId"];
	        this.groupInfo = this.convertValues(source["groupInfo"], Group);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class FollowedStock {
	    StockCode: string;
	    Name: string;
	    Volume: number;
	    CostPrice: number;
	    Price: number;
	    PriceChange: number;
	    ChangePercent: number;
	    AlarmChangePercent: number;
	    AlarmPrice: number;
	    // Go type: time
	    Time: any;
	    Sort: number;
	    Cron?: string;
	    IsDel: number;
	    Groups: GroupStock[];
	    AiConfigId: number;
	    EntryPrice: number;
	    TakeProfitPrice: number;
	    StopLossPrice: number;
	
	    static createFrom(source: any = {}) {
	        return new FollowedStock(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.StockCode = source["StockCode"];
	        this.Name = source["Name"];
	        this.Volume = source["Volume"];
	        this.CostPrice = source["CostPrice"];
	        this.Price = source["Price"];
	        this.PriceChange = source["PriceChange"];
	        this.ChangePercent = source["ChangePercent"];
	        this.AlarmChangePercent = source["AlarmChangePercent"];
	        this.AlarmPrice = source["AlarmPrice"];
	        this.Time = this.convertValues(source["Time"], null);
	        this.Sort = source["Sort"];
	        this.Cron = source["Cron"];
	        this.IsDel = source["IsDel"];
	        this.Groups = this.convertValues(source["Groups"], GroupStock);
	        this.AiConfigId = source["AiConfigId"];
	        this.EntryPrice = source["EntryPrice"];
	        this.TakeProfitPrice = source["TakeProfitPrice"];
	        this.StopLossPrice = source["StopLossPrice"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class FundHistoryNetValue {
	    date: string;
	    netValue: number;
	    accumValue: number;
	    dailyGrowth: number;
	    buyStatus: string;
	    sellStatus: string;
	
	    static createFrom(source: any = {}) {
	        return new FundHistoryNetValue(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.netValue = source["netValue"];
	        this.accumValue = source["accumValue"];
	        this.dailyGrowth = source["dailyGrowth"];
	        this.buyStatus = source["buyStatus"];
	        this.sellStatus = source["sellStatus"];
	    }
	}
	export class FundHoldingStock {
	    rank: number;
	    stockCode: string;
	    stockName: string;
	    ratio: number;
	    shares: string;
	    marketCap: string;
	    quarter: string;
	    price?: number;
	    changeRate?: number;
	    market: string;
	
	    static createFrom(source: any = {}) {
	        return new FundHoldingStock(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.rank = source["rank"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.ratio = source["ratio"];
	        this.shares = source["shares"];
	        this.marketCap = source["marketCap"];
	        this.quarter = source["quarter"];
	        this.price = source["price"];
	        this.changeRate = source["changeRate"];
	        this.market = source["market"];
	    }
	}
	export class FundRankingItem {
	    code: string;
	    name: string;
	    pinyin: string;
	    netValueDate: string;
	    netUnitValue?: number;
	    netAccumulated?: number;
	    dailyGrowth?: number;
	    weekGrowth?: number;
	    monthGrowth?: number;
	    threeMonthGrowth?: number;
	    sixMonthGrowth?: number;
	    yearGrowth?: number;
	    twoYearGrowth?: number;
	    threeYearGrowth?: number;
	    ytdGrowth?: number;
	    sinceInception?: number;
	    establishDate: string;
	    purchasable: boolean;
	    scale?: number;
	    purchaseRate?: number;
	    discountRate?: number;
	    fundTypeDetail: string;
	
	    static createFrom(source: any = {}) {
	        return new FundRankingItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.pinyin = source["pinyin"];
	        this.netValueDate = source["netValueDate"];
	        this.netUnitValue = source["netUnitValue"];
	        this.netAccumulated = source["netAccumulated"];
	        this.dailyGrowth = source["dailyGrowth"];
	        this.weekGrowth = source["weekGrowth"];
	        this.monthGrowth = source["monthGrowth"];
	        this.threeMonthGrowth = source["threeMonthGrowth"];
	        this.sixMonthGrowth = source["sixMonthGrowth"];
	        this.yearGrowth = source["yearGrowth"];
	        this.twoYearGrowth = source["twoYearGrowth"];
	        this.threeYearGrowth = source["threeYearGrowth"];
	        this.ytdGrowth = source["ytdGrowth"];
	        this.sinceInception = source["sinceInception"];
	        this.establishDate = source["establishDate"];
	        this.purchasable = source["purchasable"];
	        this.scale = source["scale"];
	        this.purchaseRate = source["purchaseRate"];
	        this.discountRate = source["discountRate"];
	        this.fundTypeDetail = source["fundTypeDetail"];
	    }
	}
	export class FundRankingResult {
	    items: FundRankingItem[];
	    totalCount: number;
	    pageIndex: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new FundRankingResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.items = this.convertValues(source["items"], FundRankingItem);
	        this.totalCount = source["totalCount"];
	        this.pageIndex = source["pageIndex"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class FundSearchItem {
	    code: string;
	    name: string;
	    type: string;
	
	    static createFrom(source: any = {}) {
	        return new FundSearchItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.type = source["type"];
	    }
	}
	
	export class GapInfo {
	    direction: string;
	    date: string;
	    gapLow: number;
	    gapHigh: number;
	    widthPct: number;
	    filled: boolean;
	    fillDate: string;
	    ageDays: number;
	
	    static createFrom(source: any = {}) {
	        return new GapInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.direction = source["direction"];
	        this.date = source["date"];
	        this.gapLow = source["gapLow"];
	        this.gapHigh = source["gapHigh"];
	        this.widthPct = source["widthPct"];
	        this.filled = source["filled"];
	        this.fillDate = source["fillDate"];
	        this.ageDays = source["ageDays"];
	    }
	}
	export class GapAnalysis {
	    window: number;
	    unfilledCount: number;
	    recent: GapInfo[];
	    status: string;
	
	    static createFrom(source: any = {}) {
	        return new GapAnalysis(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.window = source["window"];
	        this.unfilledCount = source["unfilledCount"];
	        this.recent = this.convertValues(source["recent"], GapInfo);
	        this.status = source["status"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	
	export class KronosForecast {
	    direction: string;
	    changePct: number;
	    predEnd: number;
	    predHigh: number;
	    predLow: number;
	    confidence: number;
	    predLen: number;
	
	    static createFrom(source: any = {}) {
	        return new KronosForecast(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.direction = source["direction"];
	        this.changePct = source["changePct"];
	        this.predEnd = source["predEnd"];
	        this.predHigh = source["predHigh"];
	        this.predLow = source["predLow"];
	        this.confidence = source["confidence"];
	        this.predLen = source["predLen"];
	    }
	}
	export class KronosBar {
	    date: string;
	    open: number;
	    high: number;
	    low: number;
	    close: number;
	    volume: number;
	
	    static createFrom(source: any = {}) {
	        return new KronosBar(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.open = source["open"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.close = source["close"];
	        this.volume = source["volume"];
	    }
	}
	export class KronosPrediction {
	    bars: KronosBar[];
	    summary?: KronosForecast;
	
	    static createFrom(source: any = {}) {
	        return new KronosPrediction(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.bars = this.convertValues(source["bars"], KronosBar);
	        this.summary = this.convertValues(source["summary"], KronosForecast);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class TradingAiAdvice {
	    stockCode: string;
	    stockName: string;
	    rating: string;
	    modelName: string;
	    dataTime: string;
	    recommendId: number;
	    stopLossPrice: number;
	    takeProfitPrice: number;
	    takeProfitMin: number;
	    takeProfitMax: number;
	    buyPriceMin: number;
	    buyPriceMax: number;
	    reason: string;
	    riskRemarks: string;
	
	    static createFrom(source: any = {}) {
	        return new TradingAiAdvice(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.rating = source["rating"];
	        this.modelName = source["modelName"];
	        this.dataTime = source["dataTime"];
	        this.recommendId = source["recommendId"];
	        this.stopLossPrice = source["stopLossPrice"];
	        this.takeProfitPrice = source["takeProfitPrice"];
	        this.takeProfitMin = source["takeProfitMin"];
	        this.takeProfitMax = source["takeProfitMax"];
	        this.buyPriceMin = source["buyPriceMin"];
	        this.buyPriceMax = source["buyPriceMax"];
	        this.reason = source["reason"];
	        this.riskRemarks = source["riskRemarks"];
	    }
	}
	export class SectorNewsItem {
	    title: string;
	    summary: string;
	    source: string;
	    time: string;
	    url: string;
	    relatedStocks: string[];
	
	    static createFrom(source: any = {}) {
	        return new SectorNewsItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.summary = source["summary"];
	        this.source = source["source"];
	        this.time = source["time"];
	        this.url = source["url"];
	        this.relatedStocks = source["relatedStocks"];
	    }
	}
	export class PriceLevel {
	    price: number;
	    label: string;
	
	    static createFrom(source: any = {}) {
	        return new PriceLevel(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.price = source["price"];
	        this.label = source["label"];
	    }
	}
	export class KeyPriceLevels {
	    current: number;
	    resistance: PriceLevel[];
	    support: PriceLevel[];
	    buyPoints: PriceLevel[];
	    sellPoints: PriceLevel[];
	
	    static createFrom(source: any = {}) {
	        return new KeyPriceLevels(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.current = source["current"];
	        this.resistance = this.convertValues(source["resistance"], PriceLevel);
	        this.support = this.convertValues(source["support"], PriceLevel);
	        this.buyPoints = this.convertValues(source["buyPoints"], PriceLevel);
	        this.sellPoints = this.convertValues(source["sellPoints"], PriceLevel);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class IndicatorSummary {
	    trend: string;
	    macdSignal: string;
	    rsiValue: number;
	    rsiStatus: string;
	    kdjSignal: string;
	    bollStatus: string;
	    gapStatus: string;
	    summary: string;
	
	    static createFrom(source: any = {}) {
	        return new IndicatorSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.trend = source["trend"];
	        this.macdSignal = source["macdSignal"];
	        this.rsiValue = source["rsiValue"];
	        this.rsiStatus = source["rsiStatus"];
	        this.kdjSignal = source["kdjSignal"];
	        this.bollStatus = source["bollStatus"];
	        this.gapStatus = source["gapStatus"];
	        this.summary = source["summary"];
	    }
	}
	export class HoldingsDeepStock {
	    stockCode: string;
	    stockName: string;
	    currentPrice: number;
	    changePercent: number;
	    positionPct: number;
	    profitPercent: number;
	    indicators?: IndicatorSummary;
	    levels?: KeyPriceLevels;
	    capitalFlow: models.StockMoneyDataHis[];
	    capitalSummary: string;
	    industry: string;
	    industryFlow: string;
	    news: SectorNewsItem[];
	    aiAdvice?: TradingAiAdvice;
	    kronos?: KronosPrediction;
	
	    static createFrom(source: any = {}) {
	        return new HoldingsDeepStock(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.currentPrice = source["currentPrice"];
	        this.changePercent = source["changePercent"];
	        this.positionPct = source["positionPct"];
	        this.profitPercent = source["profitPercent"];
	        this.indicators = this.convertValues(source["indicators"], IndicatorSummary);
	        this.levels = this.convertValues(source["levels"], KeyPriceLevels);
	        this.capitalFlow = this.convertValues(source["capitalFlow"], models.StockMoneyDataHis);
	        this.capitalSummary = source["capitalSummary"];
	        this.industry = source["industry"];
	        this.industryFlow = source["industryFlow"];
	        this.news = this.convertValues(source["news"], SectorNewsItem);
	        this.aiAdvice = this.convertValues(source["aiAdvice"], TradingAiAdvice);
	        this.kronos = this.convertValues(source["kronos"], KronosPrediction);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class HoldingsPosition {
	    stockCode: string;
	    stockName: string;
	    volume: number;
	    costPrice: number;
	    costAmount: number;
	    currentPrice: number;
	    marketValue: number;
	    profitAmount: number;
	    profitPercent: number;
	
	    static createFrom(source: any = {}) {
	        return new HoldingsPosition(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.volume = source["volume"];
	        this.costPrice = source["costPrice"];
	        this.costAmount = source["costAmount"];
	        this.currentPrice = source["currentPrice"];
	        this.marketValue = source["marketValue"];
	        this.profitAmount = source["profitAmount"];
	        this.profitPercent = source["profitPercent"];
	    }
	}
	export class HoldingsSummaryPageData {
	    list: models.HoldingsDailySummary[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new HoldingsSummaryPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], models.HoldingsDailySummary);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class IndicatorResult {
	    macd?: Record<string, number>;
	    rsi?: Record<string, number>;
	    kdj?: Record<string, number>;
	    boll?: Record<string, number>;
	    ma?: Record<string, number>;
	    sma?: number;
	    atr?: number;
	    obv?: number;
	    cci?: number;
	    wr?: number;
	    bias?: number;
	    gap?: GapAnalysis;
	
	    static createFrom(source: any = {}) {
	        return new IndicatorResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.macd = source["macd"];
	        this.rsi = source["rsi"];
	        this.kdj = source["kdj"];
	        this.boll = source["boll"];
	        this.ma = source["ma"];
	        this.sma = source["sma"];
	        this.atr = source["atr"];
	        this.obv = source["obv"];
	        this.cci = source["cci"];
	        this.wr = source["wr"];
	        this.bias = source["bias"];
	        this.gap = this.convertValues(source["gap"], GapAnalysis);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	export class KLineData {
	    day: string;
	    open: string;
	    close: string;
	    high: string;
	    low: string;
	    volume: string;
	    amount: string;
	    changePercent: string;
	    changeValue: string;
	    amplitude: string;
	    turnoverRate: string;
	    volumeRatio: string;
	    ma?: Record<string, string>;
	
	    static createFrom(source: any = {}) {
	        return new KLineData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.day = source["day"];
	        this.open = source["open"];
	        this.close = source["close"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.volume = source["volume"];
	        this.amount = source["amount"];
	        this.changePercent = source["changePercent"];
	        this.changeValue = source["changeValue"];
	        this.amplitude = source["amplitude"];
	        this.turnoverRate = source["turnoverRate"];
	        this.volumeRatio = source["volumeRatio"];
	        this.ma = source["ma"];
	    }
	}
	export class KLineSourceResult {
	    data?: KLineData[];
	    source: string;
	
	    static createFrom(source: any = {}) {
	        return new KLineSourceResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.data = this.convertValues(source["data"], KLineData);
	        this.source = source["source"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class KronosBacktestResult {
	    asOfDate: string;
	    prediction?: KronosPrediction;
	    actualBars: KronosBar[];
	    directionHit: boolean;
	    meanAbsErrPct: number;
	
	    static createFrom(source: any = {}) {
	        return new KronosBacktestResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.asOfDate = source["asOfDate"];
	        this.prediction = this.convertValues(source["prediction"], KronosPrediction);
	        this.actualBars = this.convertValues(source["actualBars"], KronosBar);
	        this.directionHit = source["directionHit"];
	        this.meanAbsErrPct = source["meanAbsErrPct"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class KronosFactorStats {
	    samples: number;
	    hits: number;
	    hitRate: number;
	    avgPred: number;
	    avgT1: number;
	    currentW: number;
	
	    static createFrom(source: any = {}) {
	        return new KronosFactorStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.samples = source["samples"];
	        this.hits = source["hits"];
	        this.hitRate = source["hitRate"];
	        this.avgPred = source["avgPred"];
	        this.avgT1 = source["avgT1"];
	        this.currentW = source["currentW"];
	    }
	}
	
	
	export class KronosRollingCut {
	    date: string;
	    predChange: number;
	    direction: string;
	    confidence: number;
	    actualReturn: number;
	    directionHit: boolean;
	
	    static createFrom(source: any = {}) {
	        return new KronosRollingCut(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.predChange = source["predChange"];
	        this.direction = source["direction"];
	        this.confidence = source["confidence"];
	        this.actualReturn = source["actualReturn"];
	        this.directionHit = source["directionHit"];
	    }
	}
	export class KronosThresholdStat {
	    thresholdPct: number;
	    signals: number;
	    wins: number;
	    winRate: number;
	    avgReturn: number;
	    totalReturn: number;
	
	    static createFrom(source: any = {}) {
	        return new KronosThresholdStat(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.thresholdPct = source["thresholdPct"];
	        this.signals = source["signals"];
	        this.wins = source["wins"];
	        this.winRate = source["winRate"];
	        this.avgReturn = source["avgReturn"];
	        this.totalReturn = source["totalReturn"];
	    }
	}
	export class KronosRollingReport {
	    stockCode: string;
	    cutpoints: number;
	    failedCutpoints: number;
	    directionHits: number;
	    directionAcc: number;
	    buyHoldReturn: number;
	    cuts: KronosRollingCut[];
	    thresholds: KronosThresholdStat[];
	    bestThreshold: number;
	    elapsedSec: number;
	
	    static createFrom(source: any = {}) {
	        return new KronosRollingReport(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.cutpoints = source["cutpoints"];
	        this.failedCutpoints = source["failedCutpoints"];
	        this.directionHits = source["directionHits"];
	        this.directionAcc = source["directionAcc"];
	        this.buyHoldReturn = source["buyHoldReturn"];
	        this.cuts = this.convertValues(source["cuts"], KronosRollingCut);
	        this.thresholds = this.convertValues(source["thresholds"], KronosThresholdStat);
	        this.bestThreshold = source["bestThreshold"];
	        this.elapsedSec = source["elapsedSec"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class MacroSnapshotEnhanced {
	    dxy: number;
	    eurusd: number;
	    us2yr: number;
	    us5yr: number;
	    us7yr: number;
	    us10yr: number;
	    us30yr: number;
	    yieldCurve: string;
	    tltPrice: number;
	    tltChangePct: number;
	    tipPrice: number;
	    tipChangePct: number;
	    tips5y: number;
	    tips10y: number;
	    tips20y: number;
	    tips30y: number;
	    breakEven5y: number;
	    breakEven10y: number;
	    // Go type: time
	    timestamp: any;
	
	    static createFrom(source: any = {}) {
	        return new MacroSnapshotEnhanced(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.dxy = source["dxy"];
	        this.eurusd = source["eurusd"];
	        this.us2yr = source["us2yr"];
	        this.us5yr = source["us5yr"];
	        this.us7yr = source["us7yr"];
	        this.us10yr = source["us10yr"];
	        this.us30yr = source["us30yr"];
	        this.yieldCurve = source["yieldCurve"];
	        this.tltPrice = source["tltPrice"];
	        this.tltChangePct = source["tltChangePct"];
	        this.tipPrice = source["tipPrice"];
	        this.tipChangePct = source["tipChangePct"];
	        this.tips5y = source["tips5y"];
	        this.tips10y = source["tips10y"];
	        this.tips20y = source["tips20y"];
	        this.tips30y = source["tips30y"];
	        this.breakEven5y = source["breakEven5y"];
	        this.breakEven10y = source["breakEven10y"];
	        this.timestamp = this.convertValues(source["timestamp"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class PickStrategyInfo {
	    code: string;
	    name: string;
	    description: string;
	
	    static createFrom(source: any = {}) {
	        return new PickStrategyInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.description = source["description"];
	    }
	}
	
	export class Sector {
	    id: string;
	    name: string;
	    keywords: string[];
	    stockSector: string[];
	    icon: string;
	
	    static createFrom(source: any = {}) {
	        return new Sector(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.keywords = source["keywords"];
	        this.stockSector = source["stockSector"];
	        this.icon = source["icon"];
	    }
	}
	
	export class SectorNewsResponse {
	    sectorId: string;
	    sectorName: string;
	    highlights: SectorNewsItem[];
	    news: SectorNewsItem[];
	
	    static createFrom(source: any = {}) {
	        return new SectorNewsResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.sectorId = source["sectorId"];
	        this.sectorName = source["sectorName"];
	        this.highlights = this.convertValues(source["highlights"], SectorNewsItem);
	        this.news = this.convertValues(source["news"], SectorNewsItem);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class SettingConfig {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    tushareToken: string;
	    localPushEnable: boolean;
	    dingPushEnable: boolean;
	    dingRobot: string;
	    wechatPushEnable: boolean;
	    wechatRobot: string;
	    feishuPushEnable: boolean;
	    feishuRobot: string;
	    telegramPushEnable: boolean;
	    telegramBotToken: string;
	    telegramChatID: string;
	    emailPushEnable: boolean;
	    emailSmtpHost: string;
	    emailSmtpPort: number;
	    emailSmtpUser: string;
	    emailSmtpPass: string;
	    emailTo: string;
	    updateBasicInfoOnStart: boolean;
	    refreshInterval: number;
	    openAiEnable: boolean;
	    prompt: string;
	    checkUpdate: boolean;
	    updateChannel: string;
	    questionTemplate: string;
	    crawlTimeOut: number;
	    kDays: number;
	    enableDanmu: boolean;
	    browserPath: string;
	    enableNews: boolean;
	    darkTheme: boolean;
	    browserPoolSize: number;
	    enableFund: boolean;
	    enablePushNews: boolean;
	    enableOnlyPushRedNews: boolean;
	    sponsorCode: string;
	    httpProxy: string;
	    httpProxyEnabled: boolean;
	    enableAgent: boolean;
	    qgqpBId: string;
	    iwencaiApiKey: string;
	    emApiKey: string;
	    deepSeekSearchApiKey: string;
	    windowWidth: number;
	    windowHeight: number;
	    enableLlmRanking?: boolean;
	    kronosEnable: boolean;
	    kronosPythonPath: string;
	    kronosPort: number;
	    kronosModel: string;
	    kronosDevice: string;
	    kronosT: number;
	    kronosTopP: number;
	    kronosPredLen: number;
	    kronosSampleCnt: number;
	    kronosLazyStart: boolean;
	    kronosPickEnable: boolean;
	    freeStockDBEnable: boolean;
	    freeStockDBPath: string;
	    freeStockDBAddr: string;
	    freeStockDBAutoStart: boolean;
	    klineAutoSyncEnable: boolean;
	    klineAutoSyncIntervalMinutes: number;
	    aiConfigs: AIConfig[];
	
	    static createFrom(source: any = {}) {
	        return new SettingConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.tushareToken = source["tushareToken"];
	        this.localPushEnable = source["localPushEnable"];
	        this.dingPushEnable = source["dingPushEnable"];
	        this.dingRobot = source["dingRobot"];
	        this.wechatPushEnable = source["wechatPushEnable"];
	        this.wechatRobot = source["wechatRobot"];
	        this.feishuPushEnable = source["feishuPushEnable"];
	        this.feishuRobot = source["feishuRobot"];
	        this.telegramPushEnable = source["telegramPushEnable"];
	        this.telegramBotToken = source["telegramBotToken"];
	        this.telegramChatID = source["telegramChatID"];
	        this.emailPushEnable = source["emailPushEnable"];
	        this.emailSmtpHost = source["emailSmtpHost"];
	        this.emailSmtpPort = source["emailSmtpPort"];
	        this.emailSmtpUser = source["emailSmtpUser"];
	        this.emailSmtpPass = source["emailSmtpPass"];
	        this.emailTo = source["emailTo"];
	        this.updateBasicInfoOnStart = source["updateBasicInfoOnStart"];
	        this.refreshInterval = source["refreshInterval"];
	        this.openAiEnable = source["openAiEnable"];
	        this.prompt = source["prompt"];
	        this.checkUpdate = source["checkUpdate"];
	        this.updateChannel = source["updateChannel"];
	        this.questionTemplate = source["questionTemplate"];
	        this.crawlTimeOut = source["crawlTimeOut"];
	        this.kDays = source["kDays"];
	        this.enableDanmu = source["enableDanmu"];
	        this.browserPath = source["browserPath"];
	        this.enableNews = source["enableNews"];
	        this.darkTheme = source["darkTheme"];
	        this.browserPoolSize = source["browserPoolSize"];
	        this.enableFund = source["enableFund"];
	        this.enablePushNews = source["enablePushNews"];
	        this.enableOnlyPushRedNews = source["enableOnlyPushRedNews"];
	        this.sponsorCode = source["sponsorCode"];
	        this.httpProxy = source["httpProxy"];
	        this.httpProxyEnabled = source["httpProxyEnabled"];
	        this.enableAgent = source["enableAgent"];
	        this.qgqpBId = source["qgqpBId"];
	        this.iwencaiApiKey = source["iwencaiApiKey"];
	        this.emApiKey = source["emApiKey"];
	        this.deepSeekSearchApiKey = source["deepSeekSearchApiKey"];
	        this.windowWidth = source["windowWidth"];
	        this.windowHeight = source["windowHeight"];
	        this.enableLlmRanking = source["enableLlmRanking"];
	        this.kronosEnable = source["kronosEnable"];
	        this.kronosPythonPath = source["kronosPythonPath"];
	        this.kronosPort = source["kronosPort"];
	        this.kronosModel = source["kronosModel"];
	        this.kronosDevice = source["kronosDevice"];
	        this.kronosT = source["kronosT"];
	        this.kronosTopP = source["kronosTopP"];
	        this.kronosPredLen = source["kronosPredLen"];
	        this.kronosSampleCnt = source["kronosSampleCnt"];
	        this.kronosLazyStart = source["kronosLazyStart"];
	        this.kronosPickEnable = source["kronosPickEnable"];
	        this.freeStockDBEnable = source["freeStockDBEnable"];
	        this.freeStockDBPath = source["freeStockDBPath"];
	        this.freeStockDBAddr = source["freeStockDBAddr"];
	        this.freeStockDBAutoStart = source["freeStockDBAutoStart"];
	        this.klineAutoSyncEnable = source["klineAutoSyncEnable"];
	        this.klineAutoSyncIntervalMinutes = source["klineAutoSyncIntervalMinutes"];
	        this.aiConfigs = this.convertValues(source["aiConfigs"], AIConfig);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	export class StockBasic {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    ts_code: string;
	    symbol: string;
	    name: string;
	    area: string;
	    industry: string;
	    fullname: string;
	    enname: string;
	    cnspell: string;
	    market: string;
	    exchange: string;
	    curr_type: string;
	    list_status: string;
	    list_date: string;
	    delist_date: string;
	    is_hs: string;
	    act_name: string;
	    act_ent_type: string;
	    bk_name: string;
	    bk_code: string;
	
	    static createFrom(source: any = {}) {
	        return new StockBasic(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.ts_code = source["ts_code"];
	        this.symbol = source["symbol"];
	        this.name = source["name"];
	        this.area = source["area"];
	        this.industry = source["industry"];
	        this.fullname = source["fullname"];
	        this.enname = source["enname"];
	        this.cnspell = source["cnspell"];
	        this.market = source["market"];
	        this.exchange = source["exchange"];
	        this.curr_type = source["curr_type"];
	        this.list_status = source["list_status"];
	        this.list_date = source["list_date"];
	        this.delist_date = source["delist_date"];
	        this.is_hs = source["is_hs"];
	        this.act_name = source["act_name"];
	        this.act_ent_type = source["act_ent_type"];
	        this.bk_name = source["bk_name"];
	        this.bk_code = source["bk_code"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class StockChangeItem {
	    time: string;
	    code: string;
	    name: string;
	    market: number;
	    changeType: number;
	    typeName: string;
	    volume: number;
	    price: number;
	    changeRate: number;
	    amount: number;
	    industry: string;
	    concept: string;
	
	    static createFrom(source: any = {}) {
	        return new StockChangeItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.time = source["time"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.market = source["market"];
	        this.changeType = source["changeType"];
	        this.typeName = source["typeName"];
	        this.volume = source["volume"];
	        this.price = source["price"];
	        this.changeRate = source["changeRate"];
	        this.amount = source["amount"];
	        this.industry = source["industry"];
	        this.concept = source["concept"];
	    }
	}
	export class StockChangesResponse {
	    totalCount: number;
	    data: StockChangeItem[];
	
	    static createFrom(source: any = {}) {
	        return new StockChangesResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.totalCount = source["totalCount"];
	        this.data = this.convertValues(source["data"], StockChangeItem);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class StockIndicatorsResult {
	    code: string;
	    indicators?: IndicatorResult;
	    summary?: IndicatorSummary;
	
	    static createFrom(source: any = {}) {
	        return new StockIndicatorsResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.indicators = this.convertValues(source["indicators"], IndicatorResult);
	        this.summary = this.convertValues(source["summary"], IndicatorSummary);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class StockInfo {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    "日期": string;
	    "时间": string;
	    "股票代码": string;
	    "股票名称": string;
	    "上次当前价格": number;
	    "当前价格": string;
	    "成交的股票数": string;
	    "成交金额": string;
	    "今日开盘价": string;
	    "昨日收盘价": string;
	    "今日最高价": string;
	    "今日最低价": string;
	    "竞买价": string;
	    "竞卖价": string;
	    "买一报价": string;
	    "买一申报": string;
	    "买二报价": string;
	    "买二申报": string;
	    "买三报价": string;
	    "买三申报": string;
	    "买四报价": string;
	    "买四申报": string;
	    "买五报价": string;
	    "买五申报": string;
	    "卖一报价": string;
	    "卖一申报": string;
	    "卖二报价": string;
	    "卖二申报": string;
	    "卖三报价": string;
	    "卖三申报": string;
	    "卖四报价": string;
	    "卖四申报": string;
	    "卖五报价": string;
	    "卖五申报": string;
	    "市场": string;
	    "盘前盘后": string;
	    "盘前盘后涨跌幅": string;
	    changePercent: number;
	    changePrice: number;
	    highRate: number;
	    lowRate: number;
	    costPrice: number;
	    costVolume: number;
	    profit: number;
	    profitAmount: number;
	    profitAmountToday: number;
	    sort: number;
	    alarmChangePercent: number;
	    alarmPrice: number;
	    Groups: GroupStock[];
	
	    static createFrom(source: any = {}) {
	        return new StockInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this["日期"] = source["日期"];
	        this["时间"] = source["时间"];
	        this["股票代码"] = source["股票代码"];
	        this["股票名称"] = source["股票名称"];
	        this["上次当前价格"] = source["上次当前价格"];
	        this["当前价格"] = source["当前价格"];
	        this["成交的股票数"] = source["成交的股票数"];
	        this["成交金额"] = source["成交金额"];
	        this["今日开盘价"] = source["今日开盘价"];
	        this["昨日收盘价"] = source["昨日收盘价"];
	        this["今日最高价"] = source["今日最高价"];
	        this["今日最低价"] = source["今日最低价"];
	        this["竞买价"] = source["竞买价"];
	        this["竞卖价"] = source["竞卖价"];
	        this["买一报价"] = source["买一报价"];
	        this["买一申报"] = source["买一申报"];
	        this["买二报价"] = source["买二报价"];
	        this["买二申报"] = source["买二申报"];
	        this["买三报价"] = source["买三报价"];
	        this["买三申报"] = source["买三申报"];
	        this["买四报价"] = source["买四报价"];
	        this["买四申报"] = source["买四申报"];
	        this["买五报价"] = source["买五报价"];
	        this["买五申报"] = source["买五申报"];
	        this["卖一报价"] = source["卖一报价"];
	        this["卖一申报"] = source["卖一申报"];
	        this["卖二报价"] = source["卖二报价"];
	        this["卖二申报"] = source["卖二申报"];
	        this["卖三报价"] = source["卖三报价"];
	        this["卖三申报"] = source["卖三申报"];
	        this["卖四报价"] = source["卖四报价"];
	        this["卖四申报"] = source["卖四申报"];
	        this["卖五报价"] = source["卖五报价"];
	        this["卖五申报"] = source["卖五申报"];
	        this["市场"] = source["市场"];
	        this["盘前盘后"] = source["盘前盘后"];
	        this["盘前盘后涨跌幅"] = source["盘前盘后涨跌幅"];
	        this.changePercent = source["changePercent"];
	        this.changePrice = source["changePrice"];
	        this.highRate = source["highRate"];
	        this.lowRate = source["lowRate"];
	        this.costPrice = source["costPrice"];
	        this.costVolume = source["costVolume"];
	        this.profit = source["profit"];
	        this.profitAmount = source["profitAmount"];
	        this.profitAmountToday = source["profitAmountToday"];
	        this.sort = source["sort"];
	        this.alarmChangePercent = source["alarmChangePercent"];
	        this.alarmPrice = source["alarmPrice"];
	        this.Groups = this.convertValues(source["Groups"], GroupStock);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class TdxFinanceInfo {
	    market: number;
	    code: string;
	    floatShares: number;
	    totalShares: number;
	    eps: number;
	    totalAssets: number;
	    currentAssets: number;
	    fixedAssets: number;
	    intangibleAssets: number;
	    shareholderCount: number;
	    currentLiabilities: number;
	    longTermLiabilities: number;
	    capitalReserve: number;
	    totalEquity: number;
	    operatingRevenue: number;
	    operatingCost: number;
	    accountsReceivable: number;
	    operatingProfit: number;
	    investmentIncome: number;
	    netCashFlow: number;
	    inventory: number;
	    totalProfit: number;
	    afterTaxProfit: number;
	    netProfit: number;
	    undistributedProfit: number;
	    netAssetsPerShare: number;
	    ipoDate: string;
	    updatedDate: string;
	
	    static createFrom(source: any = {}) {
	        return new TdxFinanceInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.market = source["market"];
	        this.code = source["code"];
	        this.floatShares = source["floatShares"];
	        this.totalShares = source["totalShares"];
	        this.eps = source["eps"];
	        this.totalAssets = source["totalAssets"];
	        this.currentAssets = source["currentAssets"];
	        this.fixedAssets = source["fixedAssets"];
	        this.intangibleAssets = source["intangibleAssets"];
	        this.shareholderCount = source["shareholderCount"];
	        this.currentLiabilities = source["currentLiabilities"];
	        this.longTermLiabilities = source["longTermLiabilities"];
	        this.capitalReserve = source["capitalReserve"];
	        this.totalEquity = source["totalEquity"];
	        this.operatingRevenue = source["operatingRevenue"];
	        this.operatingCost = source["operatingCost"];
	        this.accountsReceivable = source["accountsReceivable"];
	        this.operatingProfit = source["operatingProfit"];
	        this.investmentIncome = source["investmentIncome"];
	        this.netCashFlow = source["netCashFlow"];
	        this.inventory = source["inventory"];
	        this.totalProfit = source["totalProfit"];
	        this.afterTaxProfit = source["afterTaxProfit"];
	        this.netProfit = source["netProfit"];
	        this.undistributedProfit = source["undistributedProfit"];
	        this.netAssetsPerShare = source["netAssetsPerShare"];
	        this.ipoDate = source["ipoDate"];
	        this.updatedDate = source["updatedDate"];
	    }
	}
	export class TdxXDXRItem {
	    date: string;
	    category: number;
	    name: string;
	    fenhong?: number;
	    peigujia?: number;
	    songzhuangu?: number;
	    peigu?: number;
	    suogu?: number;
	    preFloatShares?: number;
	    preTotalShares?: number;
	    postFloatShares?: number;
	    postTotalShares?: number;
	
	    static createFrom(source: any = {}) {
	        return new TdxXDXRItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.category = source["category"];
	        this.name = source["name"];
	        this.fenhong = source["fenhong"];
	        this.peigujia = source["peigujia"];
	        this.songzhuangu = source["songzhuangu"];
	        this.peigu = source["peigu"];
	        this.suogu = source["suogu"];
	        this.preFloatShares = source["preFloatShares"];
	        this.preTotalShares = source["preTotalShares"];
	        this.postFloatShares = source["postFloatShares"];
	        this.postTotalShares = source["postTotalShares"];
	    }
	}
	export class TdxCompanyInfoSection {
	    name: string;
	    content: string;
	
	    static createFrom(source: any = {}) {
	        return new TdxCompanyInfoSection(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.content = source["content"];
	    }
	}
	export class TdxCompanyInfoBundle {
	    sections: TdxCompanyInfoSection[];
	    xdxr: TdxXDXRItem[];
	    finance?: TdxFinanceInfo;
	
	    static createFrom(source: any = {}) {
	        return new TdxCompanyInfoBundle(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.sections = this.convertValues(source["sections"], TdxCompanyInfoSection);
	        this.xdxr = this.convertValues(source["xdxr"], TdxXDXRItem);
	        this.finance = this.convertValues(source["finance"], TdxFinanceInfo);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	
	
	export class TradingRecord {
	    ID: number;
	    StockCode: string;
	    StockName: string;
	    Direction: string;
	    Price: number;
	    Volume: number;
	    Amount: number;
	    // Go type: time
	    TradingTime: any;
	    Reason: string;
	    StopLossPrice: number;
	    TakeProfitPrice: number;
	    Fee: number;
	    MarketValue: number;
	    Mindset: string;
	    AiComment: string;
	    recordedClosePrice: number;
	    signalSnapshot: string;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new TradingRecord(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.StockCode = source["StockCode"];
	        this.StockName = source["StockName"];
	        this.Direction = source["Direction"];
	        this.Price = source["Price"];
	        this.Volume = source["Volume"];
	        this.Amount = source["Amount"];
	        this.TradingTime = this.convertValues(source["TradingTime"], null);
	        this.Reason = source["Reason"];
	        this.StopLossPrice = source["StopLossPrice"];
	        this.TakeProfitPrice = source["TakeProfitPrice"];
	        this.Fee = source["Fee"];
	        this.MarketValue = source["MarketValue"];
	        this.Mindset = source["Mindset"];
	        this.AiComment = source["AiComment"];
	        this.recordedClosePrice = source["recordedClosePrice"];
	        this.signalSnapshot = source["signalSnapshot"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class TradingRecordItem {
	    ID: number;
	    StockCode: string;
	    StockName: string;
	    Direction: string;
	    Price: number;
	    Volume: number;
	    Amount: number;
	    // Go type: time
	    TradingTime: any;
	    Reason: string;
	    StopLossPrice: number;
	    TakeProfitPrice: number;
	    Fee: number;
	    MarketValue: number;
	    Mindset: string;
	    AiComment: string;
	    recordedClosePrice: number;
	    signalSnapshot: string;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    closePrice: number;
	    profitAmount: number;
	    profitPercent: number;
	
	    static createFrom(source: any = {}) {
	        return new TradingRecordItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.StockCode = source["StockCode"];
	        this.StockName = source["StockName"];
	        this.Direction = source["Direction"];
	        this.Price = source["Price"];
	        this.Volume = source["Volume"];
	        this.Amount = source["Amount"];
	        this.TradingTime = this.convertValues(source["TradingTime"], null);
	        this.Reason = source["Reason"];
	        this.StopLossPrice = source["StopLossPrice"];
	        this.TakeProfitPrice = source["TakeProfitPrice"];
	        this.Fee = source["Fee"];
	        this.MarketValue = source["MarketValue"];
	        this.Mindset = source["Mindset"];
	        this.AiComment = source["AiComment"];
	        this.recordedClosePrice = source["recordedClosePrice"];
	        this.signalSnapshot = source["signalSnapshot"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.closePrice = source["closePrice"];
	        this.profitAmount = source["profitAmount"];
	        this.profitPercent = source["profitPercent"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class TradingRecordListQuery {
	    page: number;
	    pageSize: number;
	    keyword: string;
	    direction: string;
	    startDate: string;
	    endDate: string;
	
	    static createFrom(source: any = {}) {
	        return new TradingRecordListQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.keyword = source["keyword"];
	        this.direction = source["direction"];
	        this.startDate = source["startDate"];
	        this.endDate = source["endDate"];
	    }
	}
	export class TradingRecordPageData {
	    list: TradingRecordItem[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new TradingRecordPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], TradingRecordItem);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class TradingRecordStatistics {
	    totalBuyAmount: number;
	    totalSellAmount: number;
	    totalProfit: number;
	    profitRate: number;
	    holdingsAmount: number;
	    currentValue: number;
	    stockCount: number;
	
	    static createFrom(source: any = {}) {
	        return new TradingRecordStatistics(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.totalBuyAmount = source["totalBuyAmount"];
	        this.totalSellAmount = source["totalSellAmount"];
	        this.totalProfit = source["totalProfit"];
	        this.profitRate = source["profitRate"];
	        this.holdingsAmount = source["holdingsAmount"];
	        this.currentValue = source["currentValue"];
	        this.stockCount = source["stockCount"];
	    }
	}
	export class TypeCountStats {
	    typeName: string;
	    upCount: number;
	    downCount: number;
	    totalCount: number;
	
	    static createFrom(source: any = {}) {
	        return new TypeCountStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.typeName = source["typeName"];
	        this.upCount = source["upCount"];
	        this.downCount = source["downCount"];
	        this.totalCount = source["totalCount"];
	    }
	}

}

export namespace datasource {
	
	export class KLineBar {
	    // Go type: time
	    time: any;
	    open: number;
	    high: number;
	    low: number;
	    close: number;
	    prevClose: number;
	    volume: number;
	    volumeUnit?: string;
	    amount: number;
	    amountUnit?: string;
	
	    static createFrom(source: any = {}) {
	        return new KLineBar(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.time = this.convertValues(source["time"], null);
	        this.open = source["open"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.close = source["close"];
	        this.prevClose = source["prevClose"];
	        this.volume = source["volume"];
	        this.volumeUnit = source["volumeUnit"];
	        this.amount = source["amount"];
	        this.amountUnit = source["amountUnit"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class QuoteData {
	    code: string;
	    name: string;
	    price: number;
	    change: number;
	    changePct: number;
	    volume: number;
	    amount: number;
	    high: number;
	    low: number;
	    open: number;
	    prevClose: number;
	    // Go type: time
	    time: any;
	    extra?: Record<string, any>;
	
	    static createFrom(source: any = {}) {
	        return new QuoteData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.price = source["price"];
	        this.change = source["change"];
	        this.changePct = source["changePct"];
	        this.volume = source["volume"];
	        this.amount = source["amount"];
	        this.high = source["high"];
	        this.low = source["low"];
	        this.open = source["open"];
	        this.prevClose = source["prevClose"];
	        this.time = this.convertValues(source["time"], null);
	        this.extra = source["extra"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

export namespace gorm {
	
	export class DeletedAt {
	    // Go type: time
	    Time: any;
	    Valid: boolean;
	
	    static createFrom(source: any = {}) {
	        return new DeletedAt(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.Time = this.convertValues(source["Time"], null);
	        this.Valid = source["Valid"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

export namespace handler {
	
	export class AiModelInfo {
	    modelName: string;
	    maxTokens: number;
	    source: string;
	
	    static createFrom(source: any = {}) {
	        return new AiModelInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.modelName = source["modelName"];
	        this.maxTokens = source["maxTokens"];
	        this.source = source["source"];
	    }
	}

}

export namespace khunter {
	
	export class DataReadiness {
	    tradeDate: string;
	    completed: boolean;
	    pending: number;
	    running: number;
	    failed: number;
	    reason: string;
	
	    static createFrom(source: any = {}) {
	        return new DataReadiness(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.tradeDate = source["tradeDate"];
	        this.completed = source["completed"];
	        this.pending = source["pending"];
	        this.running = source["running"];
	        this.failed = source["failed"];
	        this.reason = source["reason"];
	    }
	}
	export class KellySuggestion {
	    strategy: string;
	    winRate: number;
	    plRatio: number;
	    fraction: number;
	
	    static createFrom(source: any = {}) {
	        return new KellySuggestion(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.strategy = source["strategy"];
	        this.winRate = source["winRate"];
	        this.plRatio = source["plRatio"];
	        this.fraction = source["fraction"];
	    }
	}
	export class KhunterMeta {
	    latestScoreDate: string;
	    latestSignalDate: string;
	    latestRunDate: string;
	
	    static createFrom(source: any = {}) {
	        return new KhunterMeta(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.latestScoreDate = source["latestScoreDate"];
	        this.latestSignalDate = source["latestSignalDate"];
	        this.latestRunDate = source["latestRunDate"];
	    }
	}
	export class PredictJob {
	    id: string;
	    code: string;
	    predLen: number;
	    asOfDate: string;
	    status: string;
	    resultJson?: string;
	    err?: string;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new PredictJob(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.predLen = source["predLen"];
	        this.asOfDate = source["asOfDate"];
	        this.status = source["status"];
	        this.resultJson = source["resultJson"];
	        this.err = source["err"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

export namespace lo {
	
	export class Tuple2_string_string_ {
	    A: string;
	    B: string;
	
	    static createFrom(source: any = {}) {
	        return new Tuple2_string_string_(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.A = source["A"];
	        this.B = source["B"];
	    }
	}

}

export namespace models {
	
	export class AIResponseResult {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    chatId: string;
	    modelName: string;
	    stockCode: string;
	    stockName: string;
	    question: string;
	    content: string;
	    IsDel: number;
	
	    static createFrom(source: any = {}) {
	        return new AIResponseResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.chatId = source["chatId"];
	        this.modelName = source["modelName"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.question = source["question"];
	        this.content = source["content"];
	        this.IsDel = source["IsDel"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AIResponseResultPageData {
	    list: AIResponseResult[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new AIResponseResultPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], AIResponseResult);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AIResponseResultQuery {
	    page: number;
	    pageSize: number;
	    chatId: string;
	    modelName: string;
	    stockCode: string;
	    stockName: string;
	    question: string;
	    startDate: string;
	    endDate: string;
	
	    static createFrom(source: any = {}) {
	        return new AIResponseResultQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.chatId = source["chatId"];
	        this.modelName = source["modelName"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.question = source["question"];
	        this.startDate = source["startDate"];
	        this.endDate = source["endDate"];
	    }
	}
	export class AiAssistantMessage {
	    role: string;
	    content: string;
	    reasoning: string;
	    time: string;
	    modelName?: string;
	    steps?: string[];
	    jsonMarkdown?: string;
	    toolCalls?: number[];
	    toolResults?: number[];
	    timeline?: number[];
	
	    static createFrom(source: any = {}) {
	        return new AiAssistantMessage(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.role = source["role"];
	        this.content = source["content"];
	        this.reasoning = source["reasoning"];
	        this.time = source["time"];
	        this.modelName = source["modelName"];
	        this.steps = source["steps"];
	        this.jsonMarkdown = source["jsonMarkdown"];
	        this.toolCalls = source["toolCalls"];
	        this.toolResults = source["toolResults"];
	        this.timeline = source["timeline"];
	    }
	}
	export class AiAssistantSessionResp {
	    messages: AiAssistantMessage[];
	    sessionId: string;
	
	    static createFrom(source: any = {}) {
	        return new AiAssistantSessionResp(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.messages = this.convertValues(source["messages"], AiAssistantMessage);
	        this.sessionId = source["sessionId"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AiAssistantSessionSummary {
	    sessionId: string;
	    title: string;
	    // Go type: time
	    updatedAt: any;
	    messageCount: number;
	
	    static createFrom(source: any = {}) {
	        return new AiAssistantSessionSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.sessionId = source["sessionId"];
	        this.title = source["title"];
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.messageCount = source["messageCount"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AiRecommendBacktest {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    AiRecommendID: number;
	    StockCode: string;
	    StockName: string;
	    SignalDate: string;
	    SignalRating: string;
	    EntryPrice: number;
	    ExitPrice: number;
	    ExitDate: string;
	    HoldingDays: number;
	    TotalReturn: number;
	    MaxDrawdown: number;
	    Csi300Return: number;
	    Alpha: number;
	    Win: boolean;
	    Source: string;
	
	    static createFrom(source: any = {}) {
	        return new AiRecommendBacktest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.AiRecommendID = source["AiRecommendID"];
	        this.StockCode = source["StockCode"];
	        this.StockName = source["StockName"];
	        this.SignalDate = source["SignalDate"];
	        this.SignalRating = source["SignalRating"];
	        this.EntryPrice = source["EntryPrice"];
	        this.ExitPrice = source["ExitPrice"];
	        this.ExitDate = source["ExitDate"];
	        this.HoldingDays = source["HoldingDays"];
	        this.TotalReturn = source["TotalReturn"];
	        this.MaxDrawdown = source["MaxDrawdown"];
	        this.Csi300Return = source["Csi300Return"];
	        this.Alpha = source["Alpha"];
	        this.Win = source["Win"];
	        this.Source = source["Source"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AiRecommendBacktestPageData {
	    list: AiRecommendBacktest[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new AiRecommendBacktestPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], AiRecommendBacktest);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AiRecommendStocks {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    // Go type: time
	    dataTime?: any;
	    modelName: string;
	    rating: string;
	    stockCode: string;
	    stockName: string;
	    bkCode: string;
	    bkName: string;
	    stockPrice: string;
	    stockCurrentPrice: string;
	    stockCurrentPriceTime: string;
	    stockClosePrice: string;
	    stockPrePrice: string;
	    recommendReason: string;
	    recommendBuyPrice: string;
	    recommendBuyPriceMin: number;
	    recommendBuyPriceMax: number;
	    recommendStopProfitPrice: string;
	    recommendStopProfitPriceMin: number;
	    recommendStopProfitPriceMax: number;
	    recommendStopLossPrice: string;
	    riskRemarks: string;
	    remarks: string;
	    enableAlert: boolean;
	
	    static createFrom(source: any = {}) {
	        return new AiRecommendStocks(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.dataTime = this.convertValues(source["dataTime"], null);
	        this.modelName = source["modelName"];
	        this.rating = source["rating"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.bkCode = source["bkCode"];
	        this.bkName = source["bkName"];
	        this.stockPrice = source["stockPrice"];
	        this.stockCurrentPrice = source["stockCurrentPrice"];
	        this.stockCurrentPriceTime = source["stockCurrentPriceTime"];
	        this.stockClosePrice = source["stockClosePrice"];
	        this.stockPrePrice = source["stockPrePrice"];
	        this.recommendReason = source["recommendReason"];
	        this.recommendBuyPrice = source["recommendBuyPrice"];
	        this.recommendBuyPriceMin = source["recommendBuyPriceMin"];
	        this.recommendBuyPriceMax = source["recommendBuyPriceMax"];
	        this.recommendStopProfitPrice = source["recommendStopProfitPrice"];
	        this.recommendStopProfitPriceMin = source["recommendStopProfitPriceMin"];
	        this.recommendStopProfitPriceMax = source["recommendStopProfitPriceMax"];
	        this.recommendStopLossPrice = source["recommendStopLossPrice"];
	        this.riskRemarks = source["riskRemarks"];
	        this.remarks = source["remarks"];
	        this.enableAlert = source["enableAlert"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AiRecommendStocksPageData {
	    list: AiRecommendStocks[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new AiRecommendStocksPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], AiRecommendStocks);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AiRecommendStocksQuery {
	    page: number;
	    pageSize: number;
	    modelName: string;
	    stockCode: string;
	    stockName: string;
	    bkCode: string;
	    bkName: string;
	    startDate: string;
	    endDate: string;
	    enableAlert?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new AiRecommendStocksQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.modelName = source["modelName"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.bkCode = source["bkCode"];
	        this.bkName = source["bkName"];
	        this.startDate = source["startDate"];
	        this.endDate = source["endDate"];
	        this.enableAlert = source["enableAlert"];
	    }
	}
	export class AllStockInfo {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    SECUCODE: string;
	    SECURITY_CODE: string;
	    SECURITY_NAME_ABBR: string;
	    NEW_PRICE: string;
	    CHANGE_RATE: string;
	    VOLUME_RATIO: string;
	    HIGH_PRICE: string;
	    LOW_PRICE: string;
	    PRE_CLOSE_PRICE: string;
	    VOLUME: string;
	    DEAL_AMOUNT: string;
	    TURNOVERRATE: string;
	    MARKET: string;
	    CONCEPT: string;
	    INDUSTRY: string;
	    MAX_TRADE_DATE: string;
	
	    static createFrom(source: any = {}) {
	        return new AllStockInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.SECUCODE = source["SECUCODE"];
	        this.SECURITY_CODE = source["SECURITY_CODE"];
	        this.SECURITY_NAME_ABBR = source["SECURITY_NAME_ABBR"];
	        this.NEW_PRICE = source["NEW_PRICE"];
	        this.CHANGE_RATE = source["CHANGE_RATE"];
	        this.VOLUME_RATIO = source["VOLUME_RATIO"];
	        this.HIGH_PRICE = source["HIGH_PRICE"];
	        this.LOW_PRICE = source["LOW_PRICE"];
	        this.PRE_CLOSE_PRICE = source["PRE_CLOSE_PRICE"];
	        this.VOLUME = source["VOLUME"];
	        this.DEAL_AMOUNT = source["DEAL_AMOUNT"];
	        this.TURNOVERRATE = source["TURNOVERRATE"];
	        this.MARKET = source["MARKET"];
	        this.CONCEPT = source["CONCEPT"];
	        this.INDUSTRY = source["INDUSTRY"];
	        this.MAX_TRADE_DATE = source["MAX_TRADE_DATE"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class AllStocksResp {
	    version: any;
	    // Go type: struct { Nextpage bool "json:\"nextpage\""; Currentpage int "json:\"currentpage\""; Data []models
	    result: any;
	    success: boolean;
	    message: string;
	    code: number;
	    url: string;
	
	    static createFrom(source: any = {}) {
	        return new AllStocksResp(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.version = source["version"];
	        this.result = this.convertValues(source["result"], Object);
	        this.success = source["success"];
	        this.message = source["message"];
	        this.code = source["code"];
	        this.url = source["url"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class BKFundFlow {
	    id: number;
	    code: string;
	    name: string;
	    netInflow: number;
	    snapTime: string;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new BKFundFlow(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.netInflow = source["netInflow"];
	        this.snapTime = source["snapTime"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class BKFundFlowPoint {
	    snapTime: string;
	    netInflow: number;
	
	    static createFrom(source: any = {}) {
	        return new BKFundFlowPoint(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.snapTime = source["snapTime"];
	        this.netInflow = source["netInflow"];
	    }
	}
	export class CommodityAsset {
	    code: string;
	    name: string;
	    assetType: string;
	    category: string;
	    exchange: string;
	    symbol: string;
	    internationalRef: string;
	    isTradable: boolean;
	
	    static createFrom(source: any = {}) {
	        return new CommodityAsset(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.code = source["code"];
	        this.name = source["name"];
	        this.assetType = source["assetType"];
	        this.category = source["category"];
	        this.exchange = source["exchange"];
	        this.symbol = source["symbol"];
	        this.internationalRef = source["internationalRef"];
	        this.isTradable = source["isTradable"];
	    }
	}
	export class ConceptFundFlow {
	    id: number;
	    code: string;
	    name: string;
	    netInflow: number;
	    snapTime: string;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new ConceptFundFlow(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.netInflow = source["netInflow"];
	        this.snapTime = source["snapTime"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ConceptFundFlowPoint {
	    snapTime: string;
	    netInflow: number;
	
	    static createFrom(source: any = {}) {
	        return new ConceptFundFlowPoint(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.snapTime = source["snapTime"];
	        this.netInflow = source["netInflow"];
	    }
	}
	export class CronTask {
	    id: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    name: string;
	    cronExpr: string;
	    taskType: string;
	    target: string;
	    params: string;
	    enable: boolean;
	    // Go type: time
	    lastRunAt?: any;
	    // Go type: time
	    nextRunAt?: any;
	    runCount: number;
	    status: string;
	    description: string;
	    lastRunResult: string;
	
	    static createFrom(source: any = {}) {
	        return new CronTask(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.name = source["name"];
	        this.cronExpr = source["cronExpr"];
	        this.taskType = source["taskType"];
	        this.target = source["target"];
	        this.params = source["params"];
	        this.enable = source["enable"];
	        this.lastRunAt = this.convertValues(source["lastRunAt"], null);
	        this.nextRunAt = this.convertValues(source["nextRunAt"], null);
	        this.runCount = source["runCount"];
	        this.status = source["status"];
	        this.description = source["description"];
	        this.lastRunResult = source["lastRunResult"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class CronTaskPageResp {
	    total: number;
	    data: CronTask[];
	
	    static createFrom(source: any = {}) {
	        return new CronTaskPageResp(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.total = source["total"];
	        this.data = this.convertValues(source["data"], CronTask);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class CronTaskQuery {
	    page: number;
	    pageSize: number;
	    name: string;
	    taskType: string;
	    status: string;
	    enable?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new CronTaskQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.name = source["name"];
	        this.taskType = source["taskType"];
	        this.status = source["status"];
	        this.enable = source["enable"];
	    }
	}
	export class CustomStrategy {
	    id: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    name: string;
	    query: string;
	    description: string;
	    sortOrder: number;
	
	    static createFrom(source: any = {}) {
	        return new CustomStrategy(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.name = source["name"];
	        this.query = source["query"];
	        this.description = source["description"];
	        this.sortOrder = source["sortOrder"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class CustomStrategyPageData {
	    list: CustomStrategy[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new CustomStrategyPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], CustomStrategy);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class CustomStrategyQuery {
	    page: number;
	    pageSize: number;
	    name: string;
	
	    static createFrom(source: any = {}) {
	        return new CustomStrategyQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.name = source["name"];
	    }
	}
	export class TechSection {
	    title: string;
	    text: string;
	
	    static createFrom(source: any = {}) {
	        return new TechSection(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.text = source["text"];
	    }
	}
	export class DailyPick {
	    id: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    stockCode: string;
	    stockName: string;
	    tradeDate: string;
	    score: number;
	    rank: number;
	    strategyCode: string;
	    strategyName: string;
	    volumeFactor: number;
	    maFactor: number;
	    rsiFactor: number;
	    macdFactor: number;
	    priceFactor: number;
	    turnoverFactor: number;
	    industryScore: number;
	    researchScore: number;
	    macroScore: number;
	    closePrice: number;
	    openPrice: number;
	    highPrice: number;
	    lowPrice: number;
	    volume: number;
	    turnoverRate: number;
	    changePercent: number;
	    ma5: number;
	    ma10: number;
	    ma20: number;
	    ma60: number;
	    macd: number;
	    macdSignal: number;
	    rsi14: number;
	    kdjK: number;
	    kdjD: number;
	    kdjJ: number;
	    bollMid: number;
	    bollUp: number;
	    bollDown: number;
	    nextOpen: number;
	    nextHigh: number;
	    nextLow: number;
	    nextClose: number;
	    nextReturn: number;
	    nextMaxReturn: number;
	    nextMaxDrawdown: number;
	    reviewed: boolean;
	    nextReturnT1: number;
	    return3d: number;
	    return5d: number;
	    strategyMult: number;
	    kronosDirection: string;
	    kronosChangePct: number;
	    kronosConfidence: number;
	    kronosScore: number;
	    kronosPredLen: number;
	    kronosHit: string;
	    finalScore: number;
	    screenScore: number;
	    llmScore: number;
	    rankingReason: string;
	    amount: number;
	    totalMv: number;
	    volumeRatio: number;
	    peRatio: number;
	    pbRatio: number;
	    industry: string;
	    concepts: string;
	    industryRank: number;
	    boardHeatLatest: number;
	    boardHeatTrend: number;
	    boardHeatPersistence: number;
	    boardHeatCooling: number;
	    boardHeatWatchCount: number;
	    boardHeatSummary: string;
	    boardHeatState: string;
	    change60dPct: number;
	    signalScore: number;
	    macdStatus: string;
	    rsiStatus: string;
	    breakout20dPct: number;
	    amplitudePct: number;
	    volumeRatio20d: number;
	    bodyPct: number;
	    pullbackMa20: boolean;
	    consolidationDays: number;
	    volatility20dPct: number;
	    maxDrawdownPct: number;
	    atr14: number;
	    dailyQualityScore: number;
	    dailyQualityFlags: string;
	    dailySource: string;
	    factorScores: string;
	    llmConfidence: number;
	    llmSector: string;
	    llmTheme: string;
	    llmThesis: string;
	    llmReason: string;
	    llmRisk: string;
	    llmCatalysts: string;
	    llmRiskFlags: string;
	    llmTags: string;
	    llmStyleFit: string;
	    llmWatchItems: string;
	    llmInvalidators: string;
	    riskScore: number;
	    riskLevel: string;
	    riskPenalty: number;
	    riskFlags: string;
	    riskChecks: string;
	    excludedByRisk: boolean;
	    portfolioPenalty: number;
	    portfolioFlags: string;
	    postAnalysisStatus: string;
	    postAnalysisCompleted: boolean;
	    postAnalysisScoreDelta: number;
	    postAnalysisLocalDelta: number;
	    postAnalysisRemoteDelta: number;
	    postAnalysisDetail: string;
	    reason: string;
	    remarks: string;
	    techBrief?: TechSection[];
	
	    static createFrom(source: any = {}) {
	        return new DailyPick(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.tradeDate = source["tradeDate"];
	        this.score = source["score"];
	        this.rank = source["rank"];
	        this.strategyCode = source["strategyCode"];
	        this.strategyName = source["strategyName"];
	        this.volumeFactor = source["volumeFactor"];
	        this.maFactor = source["maFactor"];
	        this.rsiFactor = source["rsiFactor"];
	        this.macdFactor = source["macdFactor"];
	        this.priceFactor = source["priceFactor"];
	        this.turnoverFactor = source["turnoverFactor"];
	        this.industryScore = source["industryScore"];
	        this.researchScore = source["researchScore"];
	        this.macroScore = source["macroScore"];
	        this.closePrice = source["closePrice"];
	        this.openPrice = source["openPrice"];
	        this.highPrice = source["highPrice"];
	        this.lowPrice = source["lowPrice"];
	        this.volume = source["volume"];
	        this.turnoverRate = source["turnoverRate"];
	        this.changePercent = source["changePercent"];
	        this.ma5 = source["ma5"];
	        this.ma10 = source["ma10"];
	        this.ma20 = source["ma20"];
	        this.ma60 = source["ma60"];
	        this.macd = source["macd"];
	        this.macdSignal = source["macdSignal"];
	        this.rsi14 = source["rsi14"];
	        this.kdjK = source["kdjK"];
	        this.kdjD = source["kdjD"];
	        this.kdjJ = source["kdjJ"];
	        this.bollMid = source["bollMid"];
	        this.bollUp = source["bollUp"];
	        this.bollDown = source["bollDown"];
	        this.nextOpen = source["nextOpen"];
	        this.nextHigh = source["nextHigh"];
	        this.nextLow = source["nextLow"];
	        this.nextClose = source["nextClose"];
	        this.nextReturn = source["nextReturn"];
	        this.nextMaxReturn = source["nextMaxReturn"];
	        this.nextMaxDrawdown = source["nextMaxDrawdown"];
	        this.reviewed = source["reviewed"];
	        this.nextReturnT1 = source["nextReturnT1"];
	        this.return3d = source["return3d"];
	        this.return5d = source["return5d"];
	        this.strategyMult = source["strategyMult"];
	        this.kronosDirection = source["kronosDirection"];
	        this.kronosChangePct = source["kronosChangePct"];
	        this.kronosConfidence = source["kronosConfidence"];
	        this.kronosScore = source["kronosScore"];
	        this.kronosPredLen = source["kronosPredLen"];
	        this.kronosHit = source["kronosHit"];
	        this.finalScore = source["finalScore"];
	        this.screenScore = source["screenScore"];
	        this.llmScore = source["llmScore"];
	        this.rankingReason = source["rankingReason"];
	        this.amount = source["amount"];
	        this.totalMv = source["totalMv"];
	        this.volumeRatio = source["volumeRatio"];
	        this.peRatio = source["peRatio"];
	        this.pbRatio = source["pbRatio"];
	        this.industry = source["industry"];
	        this.concepts = source["concepts"];
	        this.industryRank = source["industryRank"];
	        this.boardHeatLatest = source["boardHeatLatest"];
	        this.boardHeatTrend = source["boardHeatTrend"];
	        this.boardHeatPersistence = source["boardHeatPersistence"];
	        this.boardHeatCooling = source["boardHeatCooling"];
	        this.boardHeatWatchCount = source["boardHeatWatchCount"];
	        this.boardHeatSummary = source["boardHeatSummary"];
	        this.boardHeatState = source["boardHeatState"];
	        this.change60dPct = source["change60dPct"];
	        this.signalScore = source["signalScore"];
	        this.macdStatus = source["macdStatus"];
	        this.rsiStatus = source["rsiStatus"];
	        this.breakout20dPct = source["breakout20dPct"];
	        this.amplitudePct = source["amplitudePct"];
	        this.volumeRatio20d = source["volumeRatio20d"];
	        this.bodyPct = source["bodyPct"];
	        this.pullbackMa20 = source["pullbackMa20"];
	        this.consolidationDays = source["consolidationDays"];
	        this.volatility20dPct = source["volatility20dPct"];
	        this.maxDrawdownPct = source["maxDrawdownPct"];
	        this.atr14 = source["atr14"];
	        this.dailyQualityScore = source["dailyQualityScore"];
	        this.dailyQualityFlags = source["dailyQualityFlags"];
	        this.dailySource = source["dailySource"];
	        this.factorScores = source["factorScores"];
	        this.llmConfidence = source["llmConfidence"];
	        this.llmSector = source["llmSector"];
	        this.llmTheme = source["llmTheme"];
	        this.llmThesis = source["llmThesis"];
	        this.llmReason = source["llmReason"];
	        this.llmRisk = source["llmRisk"];
	        this.llmCatalysts = source["llmCatalysts"];
	        this.llmRiskFlags = source["llmRiskFlags"];
	        this.llmTags = source["llmTags"];
	        this.llmStyleFit = source["llmStyleFit"];
	        this.llmWatchItems = source["llmWatchItems"];
	        this.llmInvalidators = source["llmInvalidators"];
	        this.riskScore = source["riskScore"];
	        this.riskLevel = source["riskLevel"];
	        this.riskPenalty = source["riskPenalty"];
	        this.riskFlags = source["riskFlags"];
	        this.riskChecks = source["riskChecks"];
	        this.excludedByRisk = source["excludedByRisk"];
	        this.portfolioPenalty = source["portfolioPenalty"];
	        this.portfolioFlags = source["portfolioFlags"];
	        this.postAnalysisStatus = source["postAnalysisStatus"];
	        this.postAnalysisCompleted = source["postAnalysisCompleted"];
	        this.postAnalysisScoreDelta = source["postAnalysisScoreDelta"];
	        this.postAnalysisLocalDelta = source["postAnalysisLocalDelta"];
	        this.postAnalysisRemoteDelta = source["postAnalysisRemoteDelta"];
	        this.postAnalysisDetail = source["postAnalysisDetail"];
	        this.reason = source["reason"];
	        this.remarks = source["remarks"];
	        this.techBrief = this.convertValues(source["techBrief"], TechSection);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class DailyPickPageData {
	    list: DailyPick[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new DailyPickPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], DailyPick);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class DailyPickQuery {
	    page: number;
	    pageSize: number;
	    tradeDate: string;
	    startDate: string;
	    endDate: string;
	    reviewed?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new DailyPickQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.tradeDate = source["tradeDate"];
	        this.startDate = source["startDate"];
	        this.endDate = source["endDate"];
	        this.reviewed = source["reviewed"];
	    }
	}
	export class DailyPickStats {
	    totalPicks: number;
	    reviewedPicks: number;
	    winCount: number;
	    lossCount: number;
	    winRate: number;
	    avgReturn: number;
	    totalReturn: number;
	    maxReturn: number;
	    maxDrawdown: number;
	    avgMaxReturn: number;
	    avgMaxDrawdown: number;
	
	    static createFrom(source: any = {}) {
	        return new DailyPickStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.totalPicks = source["totalPicks"];
	        this.reviewedPicks = source["reviewedPicks"];
	        this.winCount = source["winCount"];
	        this.lossCount = source["lossCount"];
	        this.winRate = source["winRate"];
	        this.avgReturn = source["avgReturn"];
	        this.totalReturn = source["totalReturn"];
	        this.maxReturn = source["maxReturn"];
	        this.maxDrawdown = source["maxDrawdown"];
	        this.avgMaxReturn = source["avgMaxReturn"];
	        this.avgMaxDrawdown = source["avgMaxDrawdown"];
	    }
	}
	export class HoldingsDailySummary {
	    id: number;
	    summaryDate: string;
	    content: string;
	    modelName: string;
	    holdingsSnapshot: string;
	    stockCount: number;
	    totalProfit: number;
	    profitRate: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new HoldingsDailySummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.summaryDate = source["summaryDate"];
	        this.content = source["content"];
	        this.modelName = source["modelName"];
	        this.holdingsSnapshot = source["holdingsSnapshot"];
	        this.stockCount = source["stockCount"];
	        this.totalProfit = source["totalProfit"];
	        this.profitRate = source["profitRate"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KhunterHunting {
	    id: number;
	    code: string;
	    name: string;
	    signalDate: string;
	    enterDate: string;
	    enterScore: number;
	    supportPrice: number;
	    entryPrice: number;
	    initialStopPrice: number;
	    protectPrice: number;
	    initialRisk: number;
	    shares: number;
	    status: string;
	    trackDays: number;
	    exitDate: string;
	    exitPrice: number;
	    exitReason: string;
	    returnT1: number;
	    return3d: number;
	    return5d: number;
	    reviewed: boolean;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new KhunterHunting(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.signalDate = source["signalDate"];
	        this.enterDate = source["enterDate"];
	        this.enterScore = source["enterScore"];
	        this.supportPrice = source["supportPrice"];
	        this.entryPrice = source["entryPrice"];
	        this.initialStopPrice = source["initialStopPrice"];
	        this.protectPrice = source["protectPrice"];
	        this.initialRisk = source["initialRisk"];
	        this.shares = source["shares"];
	        this.status = source["status"];
	        this.trackDays = source["trackDays"];
	        this.exitDate = source["exitDate"];
	        this.exitPrice = source["exitPrice"];
	        this.exitReason = source["exitReason"];
	        this.returnT1 = source["returnT1"];
	        this.return3d = source["return3d"];
	        this.return5d = source["return5d"];
	        this.reviewed = source["reviewed"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KhunterObservation {
	    id: number;
	    code: string;
	    name: string;
	    signalDate: string;
	    status: string;
	    dataStatus: string;
	    triggerPrice: number;
	    signalLow: number;
	    atr14: number;
	    confirmExpire: string;
	    score: number;
	    signalRiskJson: string;
	    riskHistoryJson: string;
	    rejectReason: string;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new KhunterObservation(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.signalDate = source["signalDate"];
	        this.status = source["status"];
	        this.dataStatus = source["dataStatus"];
	        this.triggerPrice = source["triggerPrice"];
	        this.signalLow = source["signalLow"];
	        this.atr14 = source["atr14"];
	        this.confirmExpire = source["confirmExpire"];
	        this.score = source["score"];
	        this.signalRiskJson = source["signalRiskJson"];
	        this.riskHistoryJson = source["riskHistoryJson"];
	        this.rejectReason = source["rejectReason"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KhunterRiskLevel {
	    id: number;
	    date: string;
	    var1d: number;
	    var5d: number;
	    level: string;
	    positionLimit: number;
	    scoreExtra: number;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new KhunterRiskLevel(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.date = source["date"];
	        this.var1d = source["var1d"];
	        this.var5d = source["var5d"];
	        this.level = source["level"];
	        this.positionLimit = source["positionLimit"];
	        this.scoreExtra = source["scoreExtra"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KhunterRunSummary {
	    id: number;
	    tradeDate: string;
	    stockTotal: number;
	    freshStocks: number;
	    insufficientHistory: number;
	    missingTradeDate: number;
	    queryFailed: number;
	    signalCount: number;
	    candidateCount: number;
	    scoredCount: number;
	    huntedCount: number;
	    invalidDataCount: number;
	    intradayCount: number;
	    confirmedCount: number;
	    expiredCount: number;
	    untradeableCount: number;
	    riskLevel: string;
	    status: string;
	    message: string;
	    durationMs: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new KhunterRunSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.tradeDate = source["tradeDate"];
	        this.stockTotal = source["stockTotal"];
	        this.freshStocks = source["freshStocks"];
	        this.insufficientHistory = source["insufficientHistory"];
	        this.missingTradeDate = source["missingTradeDate"];
	        this.queryFailed = source["queryFailed"];
	        this.signalCount = source["signalCount"];
	        this.candidateCount = source["candidateCount"];
	        this.scoredCount = source["scoredCount"];
	        this.huntedCount = source["huntedCount"];
	        this.invalidDataCount = source["invalidDataCount"];
	        this.intradayCount = source["intradayCount"];
	        this.confirmedCount = source["confirmedCount"];
	        this.expiredCount = source["expiredCount"];
	        this.untradeableCount = source["untradeableCount"];
	        this.riskLevel = source["riskLevel"];
	        this.status = source["status"];
	        this.message = source["message"];
	        this.durationMs = source["durationMs"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KhunterScore {
	    id: number;
	    code: string;
	    name: string;
	    scoreDate: string;
	    technical: number;
	    moneyflow: number;
	    fundamental: number;
	    sector: number;
	    event: number;
	    total: number;
	    level: string;
	    vetoReason: string;
	    degraded: boolean;
	    details: string;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new KhunterScore(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.scoreDate = source["scoreDate"];
	        this.technical = source["technical"];
	        this.moneyflow = source["moneyflow"];
	        this.fundamental = source["fundamental"];
	        this.sector = source["sector"];
	        this.event = source["event"];
	        this.total = source["total"];
	        this.level = source["level"];
	        this.vetoReason = source["vetoReason"];
	        this.degraded = source["degraded"];
	        this.details = source["details"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class KhunterSignal {
	    id: number;
	    code: string;
	    name: string;
	    strategy: string;
	    signalDate: string;
	    keyDate: string;
	    keyDateType: string;
	    close: number;
	    volumeRatio: number;
	    reasons: string;
	    details: string;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new KhunterSignal(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.code = source["code"];
	        this.name = source["name"];
	        this.strategy = source["strategy"];
	        this.signalDate = source["signalDate"];
	        this.keyDate = source["keyDate"];
	        this.keyDateType = source["keyDateType"];
	        this.close = source["close"];
	        this.volumeRatio = source["volumeRatio"];
	        this.reasons = source["reasons"];
	        this.details = source["details"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class MCPServer {
	    id: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    name: string;
	    description: string;
	    url: string;
	    type: string;
	    headers: string;
	    command: string;
	    args: string;
	    env: string;
	    enable: boolean;
	    status: string;
	    testResult: string;
	
	    static createFrom(source: any = {}) {
	        return new MCPServer(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.name = source["name"];
	        this.description = source["description"];
	        this.url = source["url"];
	        this.type = source["type"];
	        this.headers = source["headers"];
	        this.command = source["command"];
	        this.args = source["args"];
	        this.env = source["env"];
	        this.enable = source["enable"];
	        this.status = source["status"];
	        this.testResult = source["testResult"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class MCPServerPageResp {
	    total: number;
	    data: MCPServer[];
	
	    static createFrom(source: any = {}) {
	        return new MCPServerPageResp(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.total = source["total"];
	        this.data = this.convertValues(source["data"], MCPServer);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class MCPServerQuery {
	    page: number;
	    pageSize: number;
	    name: string;
	    status: string;
	    enable?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new MCPServerQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.name = source["name"];
	        this.status = source["status"];
	        this.enable = source["enable"];
	    }
	}
	export class MCPServerTool {
	    id: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    mcpServerId: number;
	    toolName: string;
	    description: string;
	    paramsSchema: string;
	
	    static createFrom(source: any = {}) {
	        return new MCPServerTool(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.mcpServerId = source["mcpServerId"];
	        this.toolName = source["toolName"];
	        this.description = source["description"];
	        this.paramsSchema = source["paramsSchema"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class MarketStatistic {
	    id: number;
	    dataDate: string;
	    dataTime: string;
	    upCount: number;
	    downCount: number;
	    upRatio: number;
	    upDownRatio: number;
	    sentimentDesc: string;
	    limitUp: number;
	    limitDown: number;
	    limitRatio: number;
	    shUpCount: number;
	    shDownCount: number;
	    szUpCount: number;
	    szDownCount: number;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new MarketStatistic(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.dataDate = source["dataDate"];
	        this.dataTime = source["dataTime"];
	        this.upCount = source["upCount"];
	        this.downCount = source["downCount"];
	        this.upRatio = source["upRatio"];
	        this.upDownRatio = source["upDownRatio"];
	        this.sentimentDesc = source["sentimentDesc"];
	        this.limitUp = source["limitUp"];
	        this.limitDown = source["limitDown"];
	        this.limitRatio = source["limitRatio"];
	        this.shUpCount = source["shUpCount"];
	        this.shDownCount = source["shDownCount"];
	        this.szUpCount = source["szUpCount"];
	        this.szDownCount = source["szDownCount"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class Prompt {
	    ID: number;
	    name: string;
	    content: string;
	    type: string;
	
	    static createFrom(source: any = {}) {
	        return new Prompt(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.name = source["name"];
	        this.content = source["content"];
	        this.type = source["type"];
	    }
	}
	export class PromptTemplate {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    name: string;
	    content: string;
	    type: string;
	    roleKey: string;
	
	    static createFrom(source: any = {}) {
	        return new PromptTemplate(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.name = source["name"];
	        this.content = source["content"];
	        this.type = source["type"];
	        this.roleKey = source["roleKey"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PromptTemplatePageData {
	    list: PromptTemplate[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new PromptTemplatePageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], PromptTemplate);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PromptTemplateQuery {
	    page: number;
	    pageSize: number;
	    name: string;
	    type: string;
	    content: string;
	
	    static createFrom(source: any = {}) {
	        return new PromptTemplateQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.name = source["name"];
	        this.type = source["type"];
	        this.content = source["content"];
	    }
	}
	export class SentimentResult {
	    Score: number;
	    Category: number;
	    PositiveCount: number;
	    NegativeCount: number;
	    Description: string;
	
	    static createFrom(source: any = {}) {
	        return new SentimentResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.Score = source["Score"];
	        this.Category = source["Category"];
	        this.PositiveCount = source["PositiveCount"];
	        this.NegativeCount = source["NegativeCount"];
	        this.Description = source["Description"];
	    }
	}
	export class Skill {
	    id: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    name: string;
	    description: string;
	    category: string;
	    systemPrompt: string;
	    examples: string;
	    triggerKeywords: string;
	    mcpServerIds: string;
	    enable: boolean;
	    sortOrder: number;
	    usageCount: number;
	    avgScore: number;
	    source: string;
	    version: number;
	    confidence: number;
	
	    static createFrom(source: any = {}) {
	        return new Skill(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.name = source["name"];
	        this.description = source["description"];
	        this.category = source["category"];
	        this.systemPrompt = source["systemPrompt"];
	        this.examples = source["examples"];
	        this.triggerKeywords = source["triggerKeywords"];
	        this.mcpServerIds = source["mcpServerIds"];
	        this.enable = source["enable"];
	        this.sortOrder = source["sortOrder"];
	        this.usageCount = source["usageCount"];
	        this.avgScore = source["avgScore"];
	        this.source = source["source"];
	        this.version = source["version"];
	        this.confidence = source["confidence"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class SkillPageResp {
	    total: number;
	    data: Skill[];
	
	    static createFrom(source: any = {}) {
	        return new SkillPageResp(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.total = source["total"];
	        this.data = this.convertValues(source["data"], Skill);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class SkillQuery {
	    page: number;
	    pageSize: number;
	    name: string;
	    category: string;
	    enable?: boolean;
	
	    static createFrom(source: any = {}) {
	        return new SkillQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.name = source["name"];
	        this.category = source["category"];
	        this.enable = source["enable"];
	    }
	}
	export class StockChangeHistory {
	    id: number;
	    changeTime: string;
	    changeDate: string;
	    stockCode: string;
	    stockName: string;
	    market: number;
	    changeType: number;
	    typeName: string;
	    volume: number;
	    price: number;
	    changeRate: number;
	    amount: number;
	    industry: string;
	    concept: string;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new StockChangeHistory(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.changeTime = source["changeTime"];
	        this.changeDate = source["changeDate"];
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.market = source["market"];
	        this.changeType = source["changeType"];
	        this.typeName = source["typeName"];
	        this.volume = source["volume"];
	        this.price = source["price"];
	        this.changeRate = source["changeRate"];
	        this.amount = source["amount"];
	        this.industry = source["industry"];
	        this.concept = source["concept"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class StockChangeHistoryPageData {
	    list: StockChangeHistory[];
	    total: number;
	    page: number;
	    pageSize: number;
	    totalPages: number;
	
	    static createFrom(source: any = {}) {
	        return new StockChangeHistoryPageData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], StockChangeHistory);
	        this.total = source["total"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.totalPages = source["totalPages"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class StockChangeHistoryQuery {
	    stockCode: string;
	    stockName: string;
	    changeType: number;
	    changeTypes: number[];
	    typeName: string;
	    startDate: string;
	    endDate: string;
	    startTime: string;
	    endTime: string;
	    minVolume: number;
	    minAmount: number;
	    minChangeRate: number;
	    maxChangeRate: number;
	    industry: string;
	    concept: string;
	    page: number;
	    pageSize: number;
	
	    static createFrom(source: any = {}) {
	        return new StockChangeHistoryQuery(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.changeType = source["changeType"];
	        this.changeTypes = source["changeTypes"];
	        this.typeName = source["typeName"];
	        this.startDate = source["startDate"];
	        this.endDate = source["endDate"];
	        this.startTime = source["startTime"];
	        this.endTime = source["endTime"];
	        this.minVolume = source["minVolume"];
	        this.minAmount = source["minAmount"];
	        this.minChangeRate = source["minChangeRate"];
	        this.maxChangeRate = source["maxChangeRate"];
	        this.industry = source["industry"];
	        this.concept = source["concept"];
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	    }
	}
	export class StockInfo {
	    SECUCODE: string;
	    SECURITY_CODE: string;
	    SECURITY_NAME_ABBR: string;
	    NEW_PRICE: any;
	    CHANGE_RATE: any;
	    VOLUME_RATIO: any;
	    HIGH_PRICE: any;
	    LOW_PRICE: any;
	    PRE_CLOSE_PRICE: any;
	    VOLUME: any;
	    DEAL_AMOUNT: any;
	    TURNOVERRATE: any;
	    MARKET: string;
	    CONCEPT: any;
	    INDUSTRY: string;
	    MAX_TRADE_DATE: string;
	
	    static createFrom(source: any = {}) {
	        return new StockInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.SECUCODE = source["SECUCODE"];
	        this.SECURITY_CODE = source["SECURITY_CODE"];
	        this.SECURITY_NAME_ABBR = source["SECURITY_NAME_ABBR"];
	        this.NEW_PRICE = source["NEW_PRICE"];
	        this.CHANGE_RATE = source["CHANGE_RATE"];
	        this.VOLUME_RATIO = source["VOLUME_RATIO"];
	        this.HIGH_PRICE = source["HIGH_PRICE"];
	        this.LOW_PRICE = source["LOW_PRICE"];
	        this.PRE_CLOSE_PRICE = source["PRE_CLOSE_PRICE"];
	        this.VOLUME = source["VOLUME"];
	        this.DEAL_AMOUNT = source["DEAL_AMOUNT"];
	        this.TURNOVERRATE = source["TURNOVERRATE"];
	        this.MARKET = source["MARKET"];
	        this.CONCEPT = source["CONCEPT"];
	        this.INDUSTRY = source["INDUSTRY"];
	        this.MAX_TRADE_DATE = source["MAX_TRADE_DATE"];
	    }
	}
	export class StockMoneyDataHis {
	    date: string;
	    f2: string;
	    f3: string;
	    f62: string;
	    f184: string;
	    f66: string;
	    f69: string;
	    f72: string;
	    f75: string;
	    f78: string;
	    f81: string;
	    f84: string;
	    f87: string;
	
	    static createFrom(source: any = {}) {
	        return new StockMoneyDataHis(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.f2 = source["f2"];
	        this.f3 = source["f3"];
	        this.f62 = source["f62"];
	        this.f184 = source["f184"];
	        this.f66 = source["f66"];
	        this.f69 = source["f69"];
	        this.f72 = source["f72"];
	        this.f75 = source["f75"];
	        this.f78 = source["f78"];
	        this.f81 = source["f81"];
	        this.f84 = source["f84"];
	        this.f87 = source["f87"];
	    }
	}
	
	export class TechnicalIndicators {
	    MACD_GOLDEN_FORK: boolean;
	    KDJ_GOLDEN_FORK: boolean;
	    BREAK_THROUGH: boolean;
	    LOW_FUNDS_INFLOW: boolean;
	    HIGH_FUNDS_OUTFLOW: boolean;
	    BREAKUP_MA_5DAYS: boolean;
	    LONG_AVG_ARRAY: boolean;
	    SHORT_AVG_ARRAY: boolean;
	    UPPER_LARGE_VOLUME: boolean;
	    DOWN_NARROW_VOLUME: boolean;
	    ONE_DAYANG_LINE: boolean;
	    TWO_DAYANG_LINES: boolean;
	    RISE_SUN: boolean;
	    POWER_FULGUN: boolean;
	    RESTORE_JUSTICE: boolean;
	    DOWN_7DAYS: boolean;
	    UPPER_8DAYS: boolean;
	    UPPER_9DAYS: boolean;
	    UPPER_4DAYS: boolean;
	    HEAVEN_RULE: boolean;
	    UPSIDE_VOLUME: boolean;
	    BEARISH_ENGULFING: boolean;
	    REVERSING_HAMMER: boolean;
	    SHOOTING_STAR: boolean;
	    EVENING_STAR: boolean;
	    FIRST_DAWN: boolean;
	    PREGNANT: boolean;
	    BLACK_CLOUD_TOPS: boolean;
	    MORNING_STAR: boolean;
	    NARROW_FINISH: boolean;
	    UPP_DAYS: number;
	    CONCERN_RANK_7DAYS: number;
	    UPNDAY: number;
	    DOWNNDAY: number;
	
	    static createFrom(source: any = {}) {
	        return new TechnicalIndicators(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.MACD_GOLDEN_FORK = source["MACD_GOLDEN_FORK"];
	        this.KDJ_GOLDEN_FORK = source["KDJ_GOLDEN_FORK"];
	        this.BREAK_THROUGH = source["BREAK_THROUGH"];
	        this.LOW_FUNDS_INFLOW = source["LOW_FUNDS_INFLOW"];
	        this.HIGH_FUNDS_OUTFLOW = source["HIGH_FUNDS_OUTFLOW"];
	        this.BREAKUP_MA_5DAYS = source["BREAKUP_MA_5DAYS"];
	        this.LONG_AVG_ARRAY = source["LONG_AVG_ARRAY"];
	        this.SHORT_AVG_ARRAY = source["SHORT_AVG_ARRAY"];
	        this.UPPER_LARGE_VOLUME = source["UPPER_LARGE_VOLUME"];
	        this.DOWN_NARROW_VOLUME = source["DOWN_NARROW_VOLUME"];
	        this.ONE_DAYANG_LINE = source["ONE_DAYANG_LINE"];
	        this.TWO_DAYANG_LINES = source["TWO_DAYANG_LINES"];
	        this.RISE_SUN = source["RISE_SUN"];
	        this.POWER_FULGUN = source["POWER_FULGUN"];
	        this.RESTORE_JUSTICE = source["RESTORE_JUSTICE"];
	        this.DOWN_7DAYS = source["DOWN_7DAYS"];
	        this.UPPER_8DAYS = source["UPPER_8DAYS"];
	        this.UPPER_9DAYS = source["UPPER_9DAYS"];
	        this.UPPER_4DAYS = source["UPPER_4DAYS"];
	        this.HEAVEN_RULE = source["HEAVEN_RULE"];
	        this.UPSIDE_VOLUME = source["UPSIDE_VOLUME"];
	        this.BEARISH_ENGULFING = source["BEARISH_ENGULFING"];
	        this.REVERSING_HAMMER = source["REVERSING_HAMMER"];
	        this.SHOOTING_STAR = source["SHOOTING_STAR"];
	        this.EVENING_STAR = source["EVENING_STAR"];
	        this.FIRST_DAWN = source["FIRST_DAWN"];
	        this.PREGNANT = source["PREGNANT"];
	        this.BLACK_CLOUD_TOPS = source["BLACK_CLOUD_TOPS"];
	        this.MORNING_STAR = source["MORNING_STAR"];
	        this.NARROW_FINISH = source["NARROW_FINISH"];
	        this.UPP_DAYS = source["UPP_DAYS"];
	        this.CONCERN_RANK_7DAYS = source["CONCERN_RANK_7DAYS"];
	        this.UPNDAY = source["UPNDAY"];
	        this.DOWNNDAY = source["DOWNNDAY"];
	    }
	}
	export class VersionInfo {
	    ID: number;
	    // Go type: time
	    CreatedAt: any;
	    // Go type: time
	    UpdatedAt: any;
	    DeletedAt: gorm.DeletedAt;
	    version: string;
	    content: string;
	    icon: string;
	    alipay: string;
	    wxpay: string;
	    wxgzh: string;
	    buildTimeStamp: number;
	    officialStatement: string;
	    IsDel: number;
	
	    static createFrom(source: any = {}) {
	        return new VersionInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ID = source["ID"];
	        this.CreatedAt = this.convertValues(source["CreatedAt"], null);
	        this.UpdatedAt = this.convertValues(source["UpdatedAt"], null);
	        this.DeletedAt = this.convertValues(source["DeletedAt"], gorm.DeletedAt);
	        this.version = source["version"];
	        this.content = source["content"];
	        this.icon = source["icon"];
	        this.alipay = source["alipay"];
	        this.wxpay = source["wxpay"];
	        this.wxgzh = source["wxgzh"];
	        this.buildTimeStamp = source["buildTimeStamp"];
	        this.officialStatement = source["officialStatement"];
	        this.IsDel = source["IsDel"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

export namespace service {
	
	export class DailyPickBacktestResult {
	    stockCode: string;
	    stockName: string;
	    tradeDate: string;
	    score: number;
	    strategyCode: string;
	    strategyName: string;
	    reason: string;
	    totalReturn: number;
	    win: boolean;
	    holdingDays: number;
	    maxDrawdown: number;
	    entryPrice: number;
	    exitPrice: number;
	    slippageWarning: string;
	
	    static createFrom(source: any = {}) {
	        return new DailyPickBacktestResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stockCode = source["stockCode"];
	        this.stockName = source["stockName"];
	        this.tradeDate = source["tradeDate"];
	        this.score = source["score"];
	        this.strategyCode = source["strategyCode"];
	        this.strategyName = source["strategyName"];
	        this.reason = source["reason"];
	        this.totalReturn = source["totalReturn"];
	        this.win = source["win"];
	        this.holdingDays = source["holdingDays"];
	        this.maxDrawdown = source["maxDrawdown"];
	        this.entryPrice = source["entryPrice"];
	        this.exitPrice = source["exitPrice"];
	        this.slippageWarning = source["slippageWarning"];
	    }
	}

}

export namespace signal {
	
	export class SignalDef {
	    key: string;
	    name: string;
	    category: string;
	    direction: string;
	    tip: string;
	
	    static createFrom(source: any = {}) {
	        return new SignalDef(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.key = source["key"];
	        this.name = source["name"];
	        this.category = source["category"];
	        this.direction = source["direction"];
	        this.tip = source["tip"];
	    }
	}
	export class SignalMatch {
	    key: string;
	    name: string;
	    category: string;
	    direction: string;
	    tip: string;
	
	    static createFrom(source: any = {}) {
	        return new SignalMatch(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.key = source["key"];
	        this.name = source["name"];
	        this.category = source["category"];
	        this.direction = source["direction"];
	        this.tip = source["tip"];
	    }
	}

}

export namespace strategy {
	
	export class Strategy {
	    Name: string;
	    Code: string;
	    Description: string;
	    Category: string;
	    Prompt: string;
	    DataNeeds: string[];
	    Enabled: boolean;
	
	    static createFrom(source: any = {}) {
	        return new Strategy(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.Name = source["Name"];
	        this.Code = source["Code"];
	        this.Description = source["Description"];
	        this.Category = source["Category"];
	        this.Prompt = source["Prompt"];
	        this.DataNeeds = source["DataNeeds"];
	        this.Enabled = source["Enabled"];
	    }
	}

}

