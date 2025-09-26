/**
 * TypeScript interfaces for Live Stock Prices
 * Defines the data structures for real-time stock price data
 */

export interface LiveStockPrice {
  symbol: string
  name: string
  current_price: number
  previous_close: number
  change: number
  change_percent: number
  volume: number
  day_high: number
  day_low: number
  market_cap?: number
  pe_ratio?: number
  dividend_yield?: number
  currency: string
  exchange: string
  market_status: 'open' | 'closed' | 'pre_market' | 'after_hours' | 'unknown'
  last_updated: string
  timestamp: number
  error?: string
}

export interface MarketSummary {
  total_stocks: number
  avg_change_percent: number
  gainers: number
  losers: number
  unchanged: number
  top_gainers: Array<{
    symbol: string
    change_percent: number
  }>
  top_losers: Array<{
    symbol: string
    change_percent: number
  }>
}

export interface LivePricesResponse {
  stocks: LiveStockPrice[]
  last_updated: number
  cached: boolean
  count: number
  market_summary?: MarketSummary
  error?: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export interface LivePricesApiResponse extends ApiResponse<LivePricesResponse> {}

export interface SingleStockApiResponse extends ApiResponse<LiveStockPrice> {}

export interface MarketSummaryApiResponse extends ApiResponse<{
  summary: MarketSummary
  last_updated: number
  cached: boolean
}> {}


// Request interfaces
export interface LivePricesRequest {
  symbols?: string[]
  use_cache?: boolean
}

export interface MarketSummaryRequest {
  use_cache?: boolean
}

// Chart data interfaces for live price visualization
export interface LivePriceChartData {
  symbol: string
  name: string
  price: number
  change: number
  change_percent: number
  volume: number
  market_status: string
  timestamp: number
}

export interface LiveDashboardData {
  stocks: LiveStockPrice[]
  market_summary: MarketSummary
  last_updated: number
  is_loading: boolean
  error?: string
}

// Component props interfaces
export interface LiveDashboardProps {
  refreshInterval?: number // milliseconds
  maxStocks?: number
  showMarketSummary?: boolean
  autoRefresh?: boolean
}

export interface StockCardProps {
  stock: LiveStockPrice
  showDetails?: boolean
  compact?: boolean
}

export interface MarketSummaryCardProps {
  summary: MarketSummary
  lastUpdated: number
}

export interface PriceChangeIndicatorProps {
  change: number
  changePercent: number
  showPercentage?: boolean
  size?: 'small' | 'medium' | 'large'
}

