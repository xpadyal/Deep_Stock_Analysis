'use client'

import React, { useState } from 'react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { ChartDataPoint } from '../../types/api'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface PriceChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
  dateRange?: { start?: string; end?: string }
}

const PriceChart: React.FC<PriceChartProps> = ({ data, symbol, period, dateRange = {} }) => {
  const [showMovingAverages, setShowMovingAverages] = useState(true)
  const [showBollingerBands, setShowBollingerBands] = useState(false)

  // Filter out null values for moving averages
  const filteredData = data.filter(point => 
    showMovingAverages ? 
      (point.sma_20 !== null && point.sma_50 !== null) : 
      true
  )

  const formatXAxisTick = (tickItem: any) => {
    const date = new Date(tickItem)
    const periodDays = {
      '1d': 1,
      '5d': 5,
      '1mo': 30,
      '3mo': 90,
      '6mo': 180,
      '1y': 365,
      '2y': 730,
      '5y': 1825
    }[period] || 365

    if (periodDays <= 5) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } else if (periodDays <= 30) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } else if (periodDays <= 90) {
      return date.toLocaleDateString('en-US', { month: 'short' })
    } else {
      return date.toLocaleDateString('en-US', { year: '2-digit', month: 'short' })
    }
  }

  const formatTooltipLabel = (label: string) => {
    return new Date(label).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTooltipValue = (value: number, name: string) => {
    switch (name) {
      case 'close':
        return [`$${value.toFixed(2)}`, 'Close Price']
      case 'sma_20':
        return [`$${value.toFixed(2)}`, 'SMA 20']
      case 'sma_50':
        return [`$${value.toFixed(2)}`, 'SMA 50']
      case 'sma_200':
        return [`$${value.toFixed(2)}`, 'SMA 200']
      case 'bb_upper':
        return [`$${value.toFixed(2)}`, 'BB Upper']
      case 'bb_middle':
        return [`$${value.toFixed(2)}`, 'BB Middle']
      case 'bb_lower':
        return [`$${value.toFixed(2)}`, 'BB Lower']
      default:
        return [value.toFixed(2), name]
    }
  }

  const latestPrice = data[data.length - 1]?.close || 0
  const previousPrice = data[data.length - 2]?.close || latestPrice
  const priceChange = latestPrice - previousPrice
  const priceChangePercent = ((priceChange / previousPrice) * 100)

  // Safely format date range
  const formattedStart = dateRange.start ? new Date(dateRange.start).toLocaleDateString() : ''
  const formattedEnd = dateRange.end ? new Date(dateRange.end).toLocaleDateString() : ''

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            {symbol} Price Chart
          </h3>
          <p className="text-sm text-gray-600">
            {formattedStart}{formattedStart && formattedEnd ? ' - ' : ''}{formattedEnd}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {priceChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <div className="text-right">
              <div className="text-lg font-semibold text-gray-900">
                ${latestPrice.toFixed(2)}
              </div>
              <div className={`text-sm ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Controls */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setShowMovingAverages(!showMovingAverages)}
          className={`px-3 py-1 text-xs rounded-full ${
            showMovingAverages 
              ? 'bg-blue-100 text-blue-600 border border-blue-200' 
              : 'bg-gray-100 text-gray-600 border border-gray-200'
          }`}
        >
          Moving Averages
        </button>
        <button
          onClick={() => setShowBollingerBands(!showBollingerBands)}
          className={`px-3 py-1 text-xs rounded-full ${
            showBollingerBands 
              ? 'bg-purple-100 text-purple-600 border border-purple-200' 
              : 'bg-gray-100 text-gray-600 border border-gray-200'
          }`}
        >
          Bollinger Bands
        </button>
      </div>

      {/* Chart */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              domain={['dataMin - 5', 'dataMax + 5']}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              stroke="#666"
              fontSize={12}
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              formatter={formatTooltipValue}
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            
            {/* Price Line */}
            <Line 
              type="monotone" 
              dataKey="close" 
              stroke="#2563eb" 
              strokeWidth={2}
              dot={false}
              name="Close Price"
            />
            
            {/* Moving Averages */}
            {showMovingAverages && (
              <>
                <Line 
                  type="monotone" 
                  dataKey="sma_20" 
                  stroke="#f59e0b" 
                  strokeWidth={1} 
                  strokeDasharray="5 5"
                  dot={false}
                  name="SMA 20"
                />
                <Line 
                  type="monotone" 
                  dataKey="sma_50" 
                  stroke="#10b981" 
                  strokeWidth={1} 
                  strokeDasharray="5 5"
                  dot={false}
                  name="SMA 50"
                />
                <Line 
                  type="monotone" 
                  dataKey="sma_200" 
                  stroke="#ef4444" 
                  strokeWidth={1} 
                  strokeDasharray="5 5"
                  dot={false}
                  name="SMA 200"
                />
              </>
            )}
            
            {/* Bollinger Bands */}
            {showBollingerBands && (
              <>
                <Line 
                  type="monotone" 
                  dataKey="bb_upper" 
                  stroke="#8b5cf6" 
                  strokeWidth={1} 
                  strokeDasharray="3 3"
                  dot={false}
                  name="BB Upper"
                />
                <Line 
                  type="monotone" 
                  dataKey="bb_middle" 
                  stroke="#8b5cf6" 
                  strokeWidth={1} 
                  strokeDasharray="3 3"
                  dot={false}
                  name="BB Middle"
                />
                <Line 
                  type="monotone" 
                  dataKey="bb_lower" 
                  stroke="#8b5cf6" 
                  strokeWidth={1} 
                  strokeDasharray="3 3"
                  dot={false}
                  name="BB Lower"
                />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Summary */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="text-center">
          <div className="font-medium text-gray-900">
            {data.length} Days
          </div>
          <div className="text-gray-600">Data Points</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">
            ${Math.min(...data.map(d => d.low)).toFixed(2)}
          </div>
          <div className="text-gray-600">Low</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">
            ${Math.max(...data.map(d => d.high)).toFixed(2)}
          </div>
          <div className="text-gray-600">High</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">
            {Math.round(data.reduce((sum, d) => sum + d.volume, 0) / data.length).toLocaleString()}
          </div>
          <div className="text-gray-600">Avg Volume</div>
        </div>
      </div>
    </div>
  )
}

export default PriceChart
