'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { TrendingUp, TrendingDown, Activity, RefreshCw, AlertCircle, Clock, BarChart3, Search, Star, WifiOff } from 'lucide-react'
import { getPopularStocksPrices, getMarketSummary } from '@/lib/api'
import { LiveStockPrice, MarketSummary, LiveDashboardData } from '@/types/live-prices'
import StockSearch from './StockSearch'
import SearchedStocks from './SearchedStocks'
import StockCard from './StockCard'
import LiveStockChartModal from './LiveStockChartModal'
import { useCachedPopularStocks, useCachedMarketSummary } from '@/hooks/useCache'
// WebSocket support removed - using REST API polling with intelligent caching

interface LiveDashboardProps {
  refreshInterval?: number // milliseconds, default 30000 (30 seconds)
  maxStocks?: number // default 20
  showMarketSummary?: boolean // default true
  autoRefresh?: boolean // default true
}

const LiveDashboard: React.FC<LiveDashboardProps> = ({
  refreshInterval = 30000,
  maxStocks = 20,
  showMarketSummary = true,
  autoRefresh = true
}) => {
  // Use caching hooks for popular stocks and market summary
  const popularStocks = useCachedPopularStocks(() => getPopularStocksPrices())
  const marketSummary = useCachedMarketSummary(() => getMarketSummary())
  
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  // Search functionality state
  const [searchedStocks, setSearchedStocks] = useState<LiveStockPrice[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  
  // Derive stocks and market data early for use in callbacks
  const stocks = popularStocks.data?.data?.stocks?.slice(0, maxStocks) || []
  const marketSummaryData = marketSummary.data?.data?.summary
  
  // Chart modal state
  const [selectedStock, setSelectedStock] = useState<LiveStockPrice | null>(null)
  const [isChartModalOpen, setIsChartModalOpen] = useState(false)
  
  // WebSocket support removed - using REST API polling only
  
  // WebSocket functions removed - using REST API polling only
  
  // WebSocket reconnect function removed - using REST API polling only
  
  // WebSocket connection effects removed - using REST API polling only

  // WebSocket price update handler removed - using REST API polling only

  // Load favorites from localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('stock-favorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  // WebSocket subscription effects removed - using REST API polling only

  // Handle stock selection from search
  const handleStockSelect = useCallback((stock: LiveStockPrice) => {
    setSearchedStocks(prev => {
      const exists = prev.find(s => s.symbol === stock.symbol)
      if (!exists) {
        // WebSocket subscription removed - using REST API polling only
        return [...prev, stock]
      }
      return prev
    })
    setShowSearchResults(true)
  }, [])

  // Handle multiple stocks selection from search
  const handleMultipleStocksSelect = useCallback((stocks: LiveStockPrice[]) => {
    setSearchedStocks(prev => {
      const newStocks = stocks.filter(stock => !prev.find(s => s.symbol === stock.symbol))
      
      // WebSocket subscription removed - using REST API polling only
      
      return [...prev, ...newStocks]
    })
    setShowSearchResults(true)
  }, [])

  // Remove stock from searched stocks
  const handleRemoveStock = useCallback((symbol: string) => {
    setSearchedStocks(prev => prev.filter(s => s.symbol !== symbol))
    
    // WebSocket unsubscription removed - using REST API polling only
  }, [favorites, stocks])

  // Toggle favorite
  const handleToggleFavorite = useCallback((symbol: string) => {
    const newFavorites = favorites.includes(symbol)
      ? favorites.filter(s => s !== symbol)
      : [...favorites, symbol]
    
    setFavorites(newFavorites)
    localStorage.setItem('stock-favorites', JSON.stringify(newFavorites))
  }, [favorites])

  // Handle stock click for chart
  const handleStockClick = useCallback((stock: LiveStockPrice) => {
    setSelectedStock(stock)
    setIsChartModalOpen(true)
  }, [])

  // Close chart modal
  const handleCloseChartModal = useCallback(() => {
    setIsChartModalOpen(false)
    setSelectedStock(null)
  }, [])

  // Manual refresh function
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true)
    Promise.all([
      popularStocks.refresh(),
      marketSummary.refresh()
    ]).finally(() => {
      setIsRefreshing(false)
    })
  }, [popularStocks, marketSummary])

  // Auto-refresh setup
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      // Only refresh if not currently loading to avoid overlapping requests
      if (!popularStocks.loading && !marketSummary.loading) {
        popularStocks.refresh()
        marketSummary.refresh()
      }
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval, popularStocks, marketSummary])

  // Format price change for display
  const formatPriceChange = (change: number, changePercent: number) => {
    const safeChange = change ?? 0
    const safeChangePercent = changePercent ?? 0
    const isPositive = safeChange >= 0
    const sign = isPositive ? '+' : ''
    return {
      change: `${sign}${safeChange.toFixed(2)}`,
      percent: `${sign}${safeChangePercent.toFixed(2)}%`,
      isPositive
    }
  }

  // Format last updated time
  const formatLastUpdated = (timestamp: number) => {
    if (!timestamp) return 'Never'
    const date = new Date(timestamp * 1000)
    return date.toLocaleTimeString()
  }

  // Derive loading state from both hooks
  const isLoading = popularStocks.loading && !popularStocks.data || marketSummary.loading && !marketSummary.data
  const hasError = popularStocks.error || marketSummary.error
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600">Loading live stock prices...</p>
        </div>
      </div>
    )
  }

  // Render error state
  if (hasError && !popularStocks.data && !marketSummary.data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-4 text-red-500" />
          <p className="text-red-600 mb-4">
            {popularStocks.error?.message || marketSummary.error?.message || 'Failed to fetch live prices'}
          </p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }
  

  return (
    <div className="space-y-6">
      {/* Header with refresh controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-green-500" />
            Live Stock Prices
          </h2>
          <p className="text-gray-600">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
              📡 REST API
            </span>
            <span className="ml-2">Last updated: {popularStocks.lastUpdated?.toLocaleTimeString() || 'Never'}</span>
            {popularStocks.isFromCache && (
              <span className="ml-2 text-green-600 text-xs">📋 Cached</span>
            )}
            {autoRefresh && (
              <span className="ml-2 text-sm text-blue-600">
                • Auto-refresh every {refreshInterval / 1000}s
              </span>
            )}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {isRefreshing && (
            <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
          )}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stock Search Bar */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold text-gray-900">Search for Any Stock</h3>
        </div>
        
        <StockSearch
          onStockSelect={handleStockSelect}
          onMultipleStocksSelect={handleMultipleStocksSelect}
          placeholder="Search for any stock symbol (e.g., AAPL, TSLA, MSFT, GOOGL,AMZN)"
          showHistory={true}
          showFavorites={true}
        />
        
        <div className="mt-3 text-sm text-gray-600">
          <p>💡 <strong>Tips:</strong></p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Search for single stocks: <code className="bg-gray-100 px-1 rounded">AAPL</code></li>
            <li>Search for multiple stocks: <code className="bg-gray-100 px-1 rounded">AAPL,MSFT,GOOGL</code></li>
            <li>Click the star to add stocks to favorites</li>
            <li>Recent searches are saved automatically</li>
          </ul>
        </div>
      </div>

      {/* Searched Stocks Display */}
      {showSearchResults && searchedStocks.length > 0 && (
        <SearchedStocks
          stocks={searchedStocks}
          onRemoveStock={handleRemoveStock}
          onToggleFavorite={handleToggleFavorite}
          favorites={favorites}
          title="Your Searched Stocks"
          showRemoveButton={true}
          showFavoriteButton={true}
          compact={false}
          onStockClick={handleStockClick}
        />
      )}

      {/* Favorite Stocks Display */}
      {favorites.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <h3 className="text-lg font-semibold text-gray-900">
                Your Favorite Stocks ({favorites.length})
              </h3>
            </div>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {favorites.map((symbol) => {
                // Find the stock in popular stocks or searched stocks
                const stock = stocks.find((s: LiveStockPrice) => s.symbol === symbol) || 
                             searchedStocks.find((s: LiveStockPrice) => s.symbol === symbol)
                
                if (!stock) {
                  return (
                    <div key={symbol} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{symbol}</h4>
                          <p className="text-sm text-gray-600">Click to load data</p>
                        </div>
                        <button
                          onClick={() => handleToggleFavorite(symbol)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleStockSelect({ symbol, name: symbol } as LiveStockPrice)}
                        className="w-full mt-2 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                      >
                        Load Data
                      </button>
                    </div>
                  )
                }

                const priceChange = formatPriceChange(stock.change, stock.change_percent)
                
                return (
                  <div
                    key={stock.symbol}
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow relative"
                  >
                    <button
                      onClick={() => handleToggleFavorite(symbol)}
                      className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded z-10"
                    >
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    </button>
                    
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{stock.symbol}</h4>
                        <p className="text-sm text-gray-600 truncate" title={stock.name}>
                          {stock.name}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        stock.market_status === 'open' 
                          ? 'bg-green-100 text-green-800'
                          : stock.market_status === 'closed'
                          ? 'bg-gray-100 text-gray-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {stock.market_status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-gray-900">
                          ${(stock.current_price ?? 0).toFixed(2)}
                        </span>
                        <div className="text-right">
                          <div className={`font-semibold ${
                            priceChange.isPositive ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {priceChange.change}
                          </div>
                          <div className={`text-sm ${
                            priceChange.isPositive ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {priceChange.percent}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Vol: {(stock.volume ?? 0).toLocaleString()}</span>
                        <span>{stock.exchange}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Market Summary */}
      {showMarketSummary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Market Average</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(marketSummaryData?.avg_change_percent ?? 0).toFixed(2)}%
                </p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Gainers</p>
                <p className="text-2xl font-bold text-green-600">
                  {marketSummaryData?.gainers ?? 0}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Losers</p>
                <p className="text-2xl font-bold text-red-600">
                  {marketSummaryData?.losers ?? 0}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Unchanged</p>
                <p className="text-2xl font-bold text-gray-600">
                  {marketSummaryData?.unchanged ?? 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-gray-500" />
            </div>
          </div>
        </div>
      )}

      {/* Top Gainers & Losers */}
      {showMarketSummary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Top Gainers
            </h3>
            <div className="space-y-3">
              {(marketSummaryData?.top_gainers ?? []).map((gainer: { symbol: string; change_percent: number }, index: number) => (
                <div key={gainer.symbol} className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">{gainer.symbol}</span>
                  <span className="text-green-600 font-semibold">
                    +{(gainer.change_percent ?? 0).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-500" />
              Top Losers
            </h3>
            <div className="space-y-3">
              {(marketSummaryData?.top_losers ?? []).map((loser: { symbol: string; change_percent: number }, index: number) => (
                <div key={loser.symbol} className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">{loser.symbol}</span>
                  <span className="text-red-600 font-semibold">
                    {(loser.change_percent ?? 0).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Stock Prices Grid */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Live Stock Prices ({stocks.length} stocks)
          </h3>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {stocks.map((stock: LiveStockPrice) => (
              <StockCard
                key={stock.symbol}
                stock={stock}
                showDetails={false}
                compact={true}
                onClick={handleStockClick}
                showChartButton={true}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Footer with last refresh info */}
      <div className="text-center text-sm text-gray-500">
        {popularStocks.lastUpdated && (
          <p>Last data refresh: {popularStocks.lastUpdated.toLocaleTimeString()}</p>
        )}
        <p>Data provided by Yahoo Finance via yfinance</p>
      </div>

      {/* Chart Modal */}
      <LiveStockChartModal
        stock={selectedStock}
        isOpen={isChartModalOpen}
        onClose={handleCloseChartModal}
      />
    </div>
  )
}

export default LiveDashboard
