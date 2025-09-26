'use client'

import React from 'react'
import { X, Star, Plus, TrendingUp, TrendingDown } from 'lucide-react'
import { LiveStockPrice } from '@/types/live-prices'
import StockCard from './StockCard'

interface SearchedStocksProps {
  stocks: LiveStockPrice[]
  onRemoveStock: (symbol: string) => void
  onToggleFavorite: (symbol: string) => void
  favorites: string[]
  title?: string
  showRemoveButton?: boolean
  showFavoriteButton?: boolean
  compact?: boolean
  onStockClick?: (stock: LiveStockPrice) => void
}

const SearchedStocks: React.FC<SearchedStocksProps> = ({
  stocks,
  onRemoveStock,
  onToggleFavorite,
  favorites,
  title = "Searched Stocks",
  showRemoveButton = true,
  showFavoriteButton = true,
  compact = false,
  onStockClick
}) => {
  if (stocks.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            {title} ({stocks.length})
          </h3>
          {stocks.length > 0 && (
            <div className="text-sm text-gray-500">
              {stocks.filter(s => !s.error).length} stocks loaded
            </div>
          )}
        </div>
      </div>
      
      <div className="p-6">
        <div className={`grid gap-4 ${
          compact 
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
        }`}>
          {stocks.map((stock) => (
            <div key={stock.symbol} className="relative group">
              {/* Action Buttons */}
              <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {showFavoriteButton && (
                  <button
                    onClick={() => onToggleFavorite(stock.symbol)}
                    className="p-1 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                    title={favorites.includes(stock.symbol) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star className={`h-4 w-4 ${
                      favorites.includes(stock.symbol) 
                        ? 'text-yellow-500 fill-current' 
                        : 'text-gray-400'
                    }`} />
                  </button>
                )}
                
                {showRemoveButton && (
                  <button
                    onClick={() => onRemoveStock(stock.symbol)}
                    className="p-1 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors"
                    title="Remove from search results"
                  >
                    <X className="h-4 w-4 text-gray-400 hover:text-red-500" />
                  </button>
                )}
              </div>

              {/* Stock Card */}
              <StockCard 
                stock={stock} 
                showDetails={!compact}
                compact={compact}
                onClick={onStockClick}
                showChartButton={true}
              />
            </div>
          ))}
        </div>

        {/* Summary Statistics */}
        {stocks.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {stocks.filter(s => !s.error && s.change > 0).length}
                </div>
                <p className="text-sm text-gray-600">Gainers</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {stocks.filter(s => !s.error && s.change < 0).length}
                </div>
                <p className="text-sm text-gray-600">Losers</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">
                  {stocks.filter(s => !s.error && s.change === 0).length}
                </div>
                <p className="text-sm text-gray-600">Unchanged</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchedStocks
