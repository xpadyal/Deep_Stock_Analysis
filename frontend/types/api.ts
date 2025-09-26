// API Types matching the backend models

export interface ResearchRequest {
  topic: string
  max_iterations?: number
  include_streaming?: boolean
}

export interface SourceInfo {
  title: string
  url: string
  source: string
  relevance_score: number
}

export interface MessageResponse {
  type: string
  content: string
  timestamp?: string
  sources?: SourceInfo[]
}

export interface ResearchResponse {
  topic: string
  messages: MessageResponse[]
  status: string
  iterations_completed: number
}

export interface StreamEvent {
  event_type: string
  node_name: string
  data: Record<string, any>
  timestamp: string
}

export interface BatchResearchRequest {
  topics: string[]
  max_iterations?: number
}

export interface BatchResearchResult {
  topic: string
  status: string
  messages?: MessageResponse[]
  error?: string
}

export interface BatchResearchResponse {
  total_topics: number
  successful: number
  failed: number
  results: BatchResearchResult[]
}

export interface ToolInfo {
  name: string
  description: string
  parameters: Record<string, string>
}

export interface ToolsResponse {
  tools: ToolInfo[]
}

export interface AgentInfo {
  agent_type: string
  llm_model: string
  search_engine: string
  capabilities: string[]
  workflow: string[]
}

export interface SearchResult {
  title: string
  url: string
  snippet: string
  published_date?: string
  source?: string
  relevance_score?: number
}

export interface SearchResponse {
  query: string
  results: SearchResult[]
  total_results: number
  search_time: number
}

// Technical Analysis Types
export interface TechnicalAnalysisRequest {
  symbol: string
  period?: string // 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max
  selected_indicators?: string[]
}

export interface StockPrice {
  current_price: number
  previous_close: number
  change: number
  change_percent: number
  volume: number
  market_cap: number
  currency: string
  timestamp: string
}

export interface MovingAverages {
  sma_20: number | null
  sma_50: number | null
  sma_200: number | null
  ema_12?: number | null
  ema_26?: number | null
  ema_50?: number | null
}

export interface MACD {
  macd: number
  signal: number
  histogram: number
}

export interface BollingerBands {
  upper: number
  middle: number
  lower: number
}

export interface SupportResistance {
  recent_high: number
  recent_low: number
  current_price: number
}

export interface Stochastic {
  k_percent: number | null
  d_percent: number | null
}

export interface ADX {
  adx: number | null
  plus_di: number | null
  minus_di: number | null
}

export interface VolumeData {
  current: number
  average_20d: number
  ratio: number
}

export interface TechnicalIndicators {
  symbol: string
  period: string
  current_price: number
  moving_averages: MovingAverages
  rsi: number | null
  macd: MACD
  stochastic: Stochastic
  williams_r: number | null
  adx: ADX
  cci: number | null
  mfi: number | null
  obv: number | null
  bollinger_bands: BollingerBands
  support_resistance: SupportResistance
  volume: VolumeData
  timestamp: string
}

export interface PriceRange {
  high: number
  low: number
  current: number
}

export interface Performance {
  total_return: number
  volatility: number
  recent_1d: number
  recent_5d: number
  recent_1m: number
}

export interface PriceHistory {
  symbol: string
  period: string
  data_points: number
  price_range: PriceRange
  performance: Performance
  volume: VolumeData
  timestamp: string
}

// Chart Data Types
export interface ChartDataPoint {
  date: string
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume: number
  // Moving Averages
  sma_20?: number | null
  sma_50?: number | null
  sma_200?: number | null
  ema_12?: number | null
  ema_26?: number | null
  ema_50?: number | null
  // Momentum Indicators
  rsi?: number | null
  macd?: number | null
  macd_signal?: number | null
  macd_histogram?: number | null
  stochastic_k?: number | null
  stochastic_d?: number | null
  williams_r?: number | null
  cci?: number | null
  mfi?: number | null
  adx?: number | null
  // Volatility Indicators
  bb_upper?: number | null
  bb_middle?: number | null
  bb_lower?: number | null
  // Volume Indicators
  obv?: number | null
}

export interface ChartData {
  symbol: string
  period: string
  current_price: number
  data_points: number
  date_range: {
    start: string
    end: string
  }
  chart_data: ChartDataPoint[]
  summary: {
    high: number
    low: number
    avg_volume: number
    total_return: number
  }
}

export interface TechnicalAnalysisResponse {
  symbol: string
  period: string
  messages: MessageResponse[]
  status: string
  analysis_completed: boolean
  recommendation?: string // BUY/SELL/HOLD
  confidence_level?: string // High/Medium/Low
  price_target?: string // Changed from number to string to match backend
  risk_level?: string // Low/Medium/High
  entry_point?: string
  stop_loss?: string
  time_horizon?: string
  analysis?: string // AI analysis content
  current_price?: number
  rsi?: number
  macd?: number
  volume_ratio?: number
}

// Stock Search Types
export interface StockInfo {
  symbol: string
  name: string
  price: number
  currency: string
  exchange: string
}

export interface StockSearchResponse {
  stocks: StockInfo[]
  total: number
  query?: string
}

export interface PopularStocksResponse {
  stocks: StockInfo[]
  total: number
}