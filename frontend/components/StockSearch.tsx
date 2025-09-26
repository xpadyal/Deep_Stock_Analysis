'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Search, X, Clock, Star, TrendingUp, AlertCircle } from 'lucide-react'
import { getSingleStockPrice, getMultipleStockPrices } from '@/lib/api'
import { LiveStockPrice } from '@/types/live-prices'

interface StockSearchProps {
  onStockSelect: (stock: LiveStockPrice) => void
  onMultipleStocksSelect?: (stocks: LiveStockPrice[]) => void
  placeholder?: string
  showHistory?: boolean
  showFavorites?: boolean
}

interface SearchResult {
  symbol: string
  name: string
  price?: number
  change?: number
  change_percent?: number
  error?: string
}

const StockSearch: React.FC<StockSearchProps> = ({
  onStockSelect,
  onMultipleStocksSelect,
  placeholder = "Search for any stock symbol (e.g., AAPL, TSLA, MSFT)",
  showHistory = true,
  showFavorites = true
}) => {
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  // Load search history and favorites from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('stock-search-history')
    const savedFavorites = localStorage.getItem('stock-favorites')
    
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory))
    }
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  // Save search history to localStorage
  const saveSearchHistory = useCallback((symbol: string) => {
    const newHistory = [symbol, ...searchHistory.filter(s => s !== symbol)].slice(0, 10)
    setSearchHistory(newHistory)
    localStorage.setItem('stock-search-history', JSON.stringify(newHistory))
  }, [searchHistory])

  // Toggle favorite
  const toggleFavorite = useCallback((symbol: string) => {
    const newFavorites = favorites.includes(symbol)
      ? favorites.filter(s => s !== symbol)
      : [...favorites, symbol]
    
    setFavorites(newFavorites)
    localStorage.setItem('stock-favorites', JSON.stringify(newFavorites))
  }, [favorites])

  // Search for stocks
  const searchStocks = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      setShowSuggestions(false)
      return
    }

    setIsSearching(true)
    setError(null)

    try {
      // Check if it's a single symbol or multiple symbols
      const symbols = searchQuery.split(',').map(s => s.trim().toUpperCase()).filter(Boolean)
      
      if (symbols.length === 1) {
        // Single stock search
        const response = await getSingleStockPrice(symbols[0])
        
        if (response.success) {
          const stock = response.data
          setSearchResults([{
            symbol: stock.symbol,
            name: stock.name,
            price: stock.current_price,
            change: stock.change,
            change_percent: stock.change_percent,
            error: stock.error
          }])
        } else {
          setError(`Stock "${symbols[0]}" not found`)
          setSearchResults([])
        }
      } else if (symbols.length > 1 && symbols.length <= 10) {
        // Multiple stocks search
        const response = await getMultipleStockPrices(symbols)
        
        if (response.success) {
          const results = response.data.stocks.map(stock => ({
            symbol: stock.symbol,
            name: stock.name,
            price: stock.current_price,
            change: stock.change,
            change_percent: stock.change_percent,
            error: stock.error
          }))
          setSearchResults(results)
        } else {
          setError('Failed to fetch multiple stocks')
          setSearchResults([])
        }
      } else {
        setError('Maximum 10 stocks allowed per search')
        setSearchResults([])
      }
      
      setShowSuggestions(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  // Handle search input
  const handleSearch = useCallback((searchQuery: string) => {
    setQuery(searchQuery)
    if (searchQuery.trim()) {
      searchStocks(searchQuery)
    } else {
      setSearchResults([])
      setShowSuggestions(false)
      setError(null)
    }
  }, [searchStocks])

  // Handle stock selection
  const handleStockSelect = useCallback(async (symbol: string) => {
    try {
      const response = await getSingleStockPrice(symbol)
      if (response.success) {
        onStockSelect(response.data)
        saveSearchHistory(symbol)
        setQuery('')
        setShowSuggestions(false)
        setSearchResults([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select stock')
    }
  }, [onStockSelect, saveSearchHistory])

  // Handle multiple stocks selection
  const handleMultipleStocksSelect = useCallback(async () => {
    if (searchResults.length > 0 && onMultipleStocksSelect) {
      try {
        const symbols = searchResults.map(r => r.symbol).filter(s => !searchResults.find(r => r.symbol === s && r.error))
        const response = await getMultipleStockPrices(symbols)
        
        if (response.success) {
          onMultipleStocksSelect(response.data.stocks)
          symbols.forEach(symbol => saveSearchHistory(symbol))
          setQuery('')
          setShowSuggestions(false)
          setSearchResults([])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to select multiple stocks')
      }
    }
  }, [searchResults, onMultipleStocksSelect, saveSearchHistory])

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (searchResults.length === 1) {
        handleStockSelect(searchResults[0].symbol)
      } else if (searchResults.length > 1 && onMultipleStocksSelect) {
        handleMultipleStocksSelect()
      } else if (query.trim()) {
        searchStocks(query.trim())
      }
    }
  }

  return (
    <div className="relative w-full">
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => setShowSuggestions(true)}
          className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          placeholder={placeholder}
        />
        {query && (
          <button
            onClick={() => {
              setQuery('')
              setSearchResults([])
              setShowSuggestions(false)
              setError(null)
            }}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {/* Loading Indicator */}
      {isSearching && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <div className="p-4 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Searching stocks...</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-red-200 rounded-lg shadow-lg z-10">
          <div className="p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search Results */}
      {showSuggestions && !isSearching && (searchResults.length > 0 || searchHistory.length > 0 || favorites.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-96 overflow-y-auto">
          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="p-2">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-gray-900">Search Results</h4>
                {searchResults.length > 1 && onMultipleStocksSelect && (
                  <button
                    onClick={handleMultipleStocksSelect}
                    className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                  >
                    Add All
                  </button>
                )}
              </div>
              {searchResults.map((result, index) => (
                <div
                  key={`${result.symbol}-${index}`}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                  onClick={() => !result.error && handleStockSelect(result.symbol)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{result.symbol}</span>
                      {favorites.includes(result.symbol) && (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 truncate">{result.name}</p>
                    {result.error && (
                      <p className="text-sm text-red-600">{result.error}</p>
                    )}
                  </div>
                  {!result.error && result.price && (
                    <div className="text-right">
                      <div className="font-medium text-gray-900">
                        ${result.price.toFixed(2)}
                      </div>
                      <div className={`text-sm ${(result.change ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {(result.change ?? 0) >= 0 ? '+' : ''}{result.change?.toFixed(2)} ({result.change_percent?.toFixed(2)}%)
                      </div>
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(result.symbol)
                    }}
                    className="ml-2 p-1 hover:bg-gray-100 rounded"
                  >
                    <Star className={`h-4 w-4 ${favorites.includes(result.symbol) ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Search History */}
          {showHistory && searchHistory.length > 0 && searchResults.length === 0 && (
            <div className="p-2 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-gray-400" />
                <h4 className="text-sm font-medium text-gray-900">Recent Searches</h4>
              </div>
              {searchHistory.slice(0, 5).map((symbol) => (
                <div
                  key={symbol}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                  onClick={() => handleStockSelect(symbol)}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{symbol}</span>
                    {favorites.includes(symbol) && (
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(symbol)
                    }}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Star className={`h-4 w-4 ${favorites.includes(symbol) ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Favorites */}
          {showFavorites && favorites.length > 0 && searchResults.length === 0 && (
            <div className="p-2 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                <h4 className="text-sm font-medium text-gray-900">Favorites</h4>
              </div>
              {favorites.slice(0, 5).map((symbol) => (
                <div
                  key={symbol}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                  onClick={() => handleStockSelect(symbol)}
                >
                  <span className="font-medium text-gray-900">{symbol}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(symbol)
                    }}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StockSearch

