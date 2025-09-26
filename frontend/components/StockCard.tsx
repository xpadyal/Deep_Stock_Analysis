'use client'

import React from 'react'
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import { LiveStockPrice } from '@/types/live-prices'

interface StockCardProps {
  stock: LiveStockPrice
  showDetails?: boolean
  compact?: boolean
  onClick?: (stock: LiveStockPrice) => void
  showChartButton?: boolean
}

const StockCard: React.FC<StockCardProps> = ({ 
  stock, 
  showDetails = true, 
  compact = false,
  onClick,
  showChartButton = true
}) => {
  // Handle error state
  if (stock.error) {
    return (
      <div className={`p-4 border border-red-200 rounded-lg bg-red-50 ${
        compact ? 'p-3' : 'p-4'
      }`}>
        <div className="flex justify-between items-start mb-2">
          <div>
            <h4 className="font-semibold text-red-900">{stock.symbol}</h4>
            <p className="text-sm text-red-600">Error loading data</p>
          </div>
        </div>
        <p className="text-xs text-red-500">{stock.error}</p>
      </div>
    )
  }

  // Format price change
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

  // Get market status color
  const getMarketStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800'
      case 'closed':
        return 'bg-gray-100 text-gray-800'
      case 'pre_market':
      case 'after_hours':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const priceChange = formatPriceChange(stock.change, stock.change_percent)

  if (compact) {
    return (
      <div 
        className={`p-3 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white ${
          onClick ? 'cursor-pointer' : ''
        }`}
        onClick={() => onClick && onClick(stock)}
      >
        <div className="flex justify-between items-center">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-900">{stock.symbol}</h4>
              {priceChange.isPositive ? (
                <TrendingUp className="w-3 h-3 text-green-500" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-500" />
              )}
              {showChartButton && onClick && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onClick(stock)
                  }}
                  className="p-1 hover:bg-blue-100 rounded transition-colors"
                  title="View Chart"
                >
                  <BarChart3 className="w-3 h-3 text-blue-500" />
                </button>
              )}
            </div>
            <p className="text-sm text-gray-600 truncate" title={stock.name}>
              {stock.name}
            </p>
          </div>
          
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900">
              ${(stock.current_price ?? 0).toFixed(2)}
            </div>
            <div className={`text-sm font-medium ${
              priceChange.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {priceChange.percent}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className={`p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white ${
        onClick ? 'cursor-pointer' : ''
      }`}
      onClick={() => onClick && onClick(stock)}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-gray-900">{stock.symbol}</h4>
            {showChartButton && onClick && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onClick(stock)
                }}
                className="p-1 hover:bg-blue-100 rounded transition-colors"
                title="View Chart"
              >
                <BarChart3 className="w-4 h-4 text-blue-500" />
              </button>
            )}
          </div>
          <p className="text-sm text-gray-600 truncate" title={stock.name}>
            {stock.name}
          </p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMarketStatusColor(stock.market_status)}`}>
          {stock.market_status.replace('_', ' ')}
        </span>
      </div>
      
      {/* Price and Change */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-gray-900">
            ${(stock.current_price ?? 0).toFixed(2)}
          </span>
          <div className="text-right">
            <div className={`font-semibold flex items-center gap-1 ${
              priceChange.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {priceChange.isPositive ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              {priceChange.change}
            </div>
            <div className={`text-sm ${
              priceChange.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {priceChange.percent}
            </div>
          </div>
        </div>
        
        {/* Additional Details */}
        {showDetails && (
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500">Previous Close</p>
              <p className="text-sm font-medium text-gray-900">
                ${(stock.previous_close ?? 0).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Volume</p>
              <p className="text-sm font-medium text-gray-900">
                {(stock.volume ?? 0).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Day High</p>
              <p className="text-sm font-medium text-gray-900">
                ${(stock.day_high ?? 0).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Day Low</p>
              <p className="text-sm font-medium text-gray-900">
                ${(stock.day_low ?? 0).toFixed(2)}
              </p>
            </div>
          </div>
        )}
        
        {/* Exchange and Currency */}
        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-500">{stock.exchange}</span>
          <span className="text-xs text-gray-500">{stock.currency}</span>
        </div>
      </div>
    </div>
  )
}

export default StockCard
