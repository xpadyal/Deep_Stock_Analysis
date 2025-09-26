'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, TrendingUp, X } from 'lucide-react'
import { StockInfo, StockSearchResponse } from '../types/api'

interface StockSelectorProps {
  onStockSelect: (stock: StockInfo | null) => void
  selectedStock?: StockInfo | null
  placeholder?: string
  className?: string
}

const StockSelector: React.FC<StockSelectorProps> = ({
  onStockSelect,
  selectedStock,
  placeholder = "Search stocks...",
  className = ""
}) => {
  const [query, setQuery] = useState('')
  const [stocks, setStocks] = useState<StockInfo[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [popularStocks, setPopularStocks] = useState<StockInfo[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Load popular stocks on component mount
  useEffect(() => {
    const fetchPopularStocks = async () => {
      try {
        const response = await fetch('http://localhost:8000/stocks/popular')
        if (response.ok) {
          const data = await response.json()
          setPopularStocks(data.stocks || [])
        }
      } catch (error) {

      }
    }

    fetchPopularStocks()
  }, [])

  // Search stocks when query changes
  useEffect(() => {
    const searchStocks = async () => {
      if (query.length < 1) {
        setStocks([])
        return
      }

      setLoading(true)
      try {
        const response = await fetch(`http://localhost:8000/stocks/search?query=${encodeURIComponent(query)}&limit=10`)
        if (response.ok) {
          const data: StockSearchResponse = await response.json()
          setStocks(data.stocks || [])
        }
      } catch (error) {

        setStocks([])
      } finally {
        setLoading(false)
      }
    }

    const timeoutId = setTimeout(searchStocks, 300) // Debounce search
    return () => clearTimeout(timeoutId)
  }, [query])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleStockSelect = (stock: StockInfo) => {
    onStockSelect(stock)
    setQuery('')
    setIsOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    setIsOpen(true)
  }

  const handleInputFocus = () => {
    setIsOpen(true)
  }

  const clearSelection = () => {
    onStockSelect(null)
    setQuery('')
  }

  const displayStocks = query.length > 0 ? stocks : popularStocks.slice(0, 10)

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={selectedStock ? `${selectedStock.symbol} - ${selectedStock.name}` : query}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {selectedStock && (
          <button
            onClick={clearSelection}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {loading ? (
            <div className="px-4 py-2 text-sm text-gray-500">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                Searching...
              </div>
            </div>
          ) : displayStocks.length > 0 ? (
            <>
              {query.length === 0 && (
                <div className="px-4 py-2 text-xs font-medium text-gray-500 bg-gray-50 border-b">
                  Popular Stocks
                </div>
              )}
              {displayStocks.map((stock, index) => (
                <div
                  key={`${stock.symbol}-${index}`}
                  onClick={() => handleStockSelect(stock)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {stock.symbol}
                        </div>
                        <div className="text-xs text-gray-500 truncate max-w-xs">
                          {stock.name}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        ${stock.price.toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {stock.exchange}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : query.length > 0 ? (
            <div className="px-4 py-2 text-sm text-gray-500">
              No stocks found for "{query}"
            </div>
          ) : (
            <div className="px-4 py-2 text-sm text-gray-500">
              Start typing to search stocks...
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StockSelector
