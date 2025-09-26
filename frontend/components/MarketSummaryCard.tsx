'use client'

import React from 'react'
import { TrendingUp, TrendingDown, BarChart3, Clock, Minus } from 'lucide-react'
import { MarketSummary } from '@/types/live-prices'

interface MarketSummaryCardProps {
  summary: MarketSummary
  lastUpdated: number
  showTopMovers?: boolean
}

const MarketSummaryCard: React.FC<MarketSummaryCardProps> = ({
  summary,
  lastUpdated,
  showTopMovers = true
}) => {
  // Format last updated time
  const formatLastUpdated = (timestamp: number) => {
    if (!timestamp) return 'Never'
    const date = new Date(timestamp * 1000)
    return date.toLocaleTimeString()
  }

  // Get market sentiment color
  const getMarketSentiment = () => {
    if (summary.avg_change_percent > 0.5) {
      return { color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' }
    } else if (summary.avg_change_percent < -0.5) {
      return { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' }
    } else {
      return { color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' }
    }
  }

  const sentiment = getMarketSentiment()

  return (
    <div className="space-y-6">
      {/* Overall Market Status */}
      <div className={`p-6 rounded-lg border-2 ${sentiment.bg} ${sentiment.border}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Market Overview</h3>
          <span className="text-sm text-gray-500">
            Updated: {formatLastUpdated(lastUpdated)}
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <BarChart3 className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-sm font-medium text-gray-600">Average Change</p>
            <p className={`text-2xl font-bold ${sentiment.color}`}>
              {summary.avg_change_percent > 0 ? '+' : ''}{summary.avg_change_percent.toFixed(2)}%
            </p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-sm font-medium text-gray-600">Gainers</p>
            <p className="text-2xl font-bold text-green-600">
              {summary.gainers}
            </p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingDown className="w-6 h-6 text-red-500" />
            </div>
            <p className="text-sm font-medium text-gray-600">Losers</p>
            <p className="text-2xl font-bold text-red-600">
              {summary.losers}
            </p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Clock className="w-6 h-6 text-gray-500" />
            </div>
            <p className="text-sm font-medium text-gray-600">Unchanged</p>
            <p className="text-2xl font-bold text-gray-600">
              {summary.unchanged}
            </p>
          </div>
        </div>
      </div>

      {/* Top Movers */}
      {showTopMovers && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Gainers */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900">Top Gainers</h3>
            </div>
            
            {summary.top_gainers.length > 0 ? (
              <div className="space-y-3">
                {summary.top_gainers.map((gainer, index) => (
                  <div key={gainer.symbol} className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-500">
                        #{index + 1}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {gainer.symbol}
                      </span>
                    </div>
                    <span className="text-green-600 font-semibold">
                      +{gainer.change_percent.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No gainers available</p>
            )}
          </div>
          
          {/* Top Losers */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <TrendingDown className="w-5 h-5 text-red-500" />
              <h3 className="text-lg font-semibold text-gray-900">Top Losers</h3>
            </div>
            
            {summary.top_losers.length > 0 ? (
              <div className="space-y-3">
                {summary.top_losers.map((loser, index) => (
                  <div key={loser.symbol} className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-500">
                        #{index + 1}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {loser.symbol}
                      </span>
                    </div>
                    <span className="text-red-600 font-semibold">
                      {loser.change_percent.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No losers available</p>
            )}
          </div>
        </div>
      )}

      {/* Market Statistics */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Market Statistics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {summary.total_stocks}
            </div>
            <p className="text-sm text-gray-600">Total Stocks Tracked</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {((summary.gainers / summary.total_stocks) * 100).toFixed(1)}%
            </div>
            <p className="text-sm text-gray-600">Stocks Gaining</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600 mb-2">
              {((summary.losers / summary.total_stocks) * 100).toFixed(1)}%
            </div>
            <p className="text-sm text-gray-600">Stocks Losing</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MarketSummaryCard

