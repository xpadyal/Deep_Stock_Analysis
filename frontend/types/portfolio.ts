// Portfolio Management Types

export interface Portfolio {
  id?: number
  user_id: string
  name: string
  description?: string
  created_at?: string
  updated_at?: string
  is_default: boolean
  currency: string
}

export interface Position {
  id?: number
  portfolio_id: number
  symbol: string
  quantity: number
  average_price: number
  current_price?: number
  total_value?: number
  unrealized_pnl?: number
  unrealized_pnl_percent?: number
  created_at?: string
  updated_at?: string
}

export interface Transaction {
  id?: number
  portfolio_id: number
  symbol: string
  transaction_type: 'BUY' | 'SELL' | 'DIVIDEND' | 'SPLIT'
  quantity: number
  price: number
  fees?: number
  total_amount: number
  transaction_date: string
  notes?: string
  created_at?: string
}

export interface PortfolioPerformance {
  portfolio_id: number
  total_value: number
  total_cost: number
  total_pnl: number
  total_pnl_percent: number
  day_change: number
  day_change_percent: number
  week_change: number
  week_change_percent: number
  month_change: number
  month_change_percent: number
  year_change: number
  year_change_percent: number
  calculated_at: string
}

export interface PortfolioAnalytics {
  portfolio_id: number
  sharpe_ratio?: number
  beta?: number
  alpha?: number
  volatility?: number
  max_drawdown?: number
  diversification_ratio?: number
  sector_allocation: Record<string, number>
  calculated_at: string
}

export interface PositionWithMetrics {
  position: Position
  day_change: number
  day_change_percent: number
  allocation_percent: number
}

export interface PortfolioSummary {
  portfolio: Portfolio
  positions_count: number
  total_value: number
  total_cost: number
  total_pnl: number
  total_pnl_percent: number
  day_change: number
  day_change_percent: number
}

export interface PortfolioDetails {
  portfolio: Portfolio
  positions: PositionWithMetrics[]
  performance: PortfolioPerformance
  recent_transactions: Transaction[]
  analytics?: PortfolioAnalytics
}

export interface TransactionHistory {
  transactions: Transaction[]
  total_count: number
  page: number
  page_size: number
  total_pages: number
}

export interface PortfolioListResponse {
  portfolios: PortfolioSummary[]
  total_count: number
}

// Request types
export interface CreatePortfolioRequest {
  name: string
  description?: string
  currency: string
}

export interface UpdatePortfolioRequest {
  name?: string
  description?: string
  currency?: string
}

export interface AddTransactionRequest {
  portfolio_id: number
  symbol: string
  transaction_type: 'BUY' | 'SELL'
  quantity: number
  price: number
  fees?: number
  transaction_date?: string
  notes?: string
}

