'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { X, BarChart3, Calendar, Settings, RefreshCw, TrendingUp, TrendingDown, Activity, WifiOff } from 'lucide-react'
import { getSingleStockPrice } from '@/lib/api'
import { LiveStockPrice } from '@/types/live-prices'
import { ChartDataPoint } from '@/types/api'
import PriceChart from './charts/PriceChart'
import RSIChart from './charts/RSIChart'
import MACDChart from './charts/MACDChart'
import VolumeChart from './charts/VolumeChart'

interface LiveStockChartModalProps {
  stock: LiveStockPrice | null
  isOpen: boolean
  onClose: () => void
}

type ChartType = 'price' | 'rsi' | 'macd' | 'volume'
type TimePeriod = '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '2y' | '5y'

const LiveStockChartModal: React.FC<LiveStockChartModalProps> = ({
  stock,
  isOpen,
  onClose
}) => {
  const [activeChart, setActiveChart] = useState<ChartType>('price')
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('1y')
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])
  // mutable ref to avoid re-render on each tick
  const chartDataRef = React.useRef<ChartDataPoint[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [livePrice, setLivePrice] = useState<LiveStockPrice | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshInterval, setRefreshInterval] = useState(30000) // 30 seconds
  
  // WebSocket support removed - using REST API polling only
  const shouldPoll = true
  
  // WebSocket connection function removed - using REST API polling only
  
  // WebSocket disconnect function removed - using REST API polling only
  
  // WebSocket connection effects removed - using REST API polling only

  // Fetch chart data
  const fetchChartData = async (symbol: string, period: TimePeriod) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

      // Try the direct chart data endpoint first
      try {
        const url = `${API_BASE_URL}/chart-data?symbol=${symbol}&period=${period}`

        const response = await fetch(url)

        if (response.ok) {
          const result = await response.json()

          if (result.chart_data && Array.isArray(result.chart_data)) {
            setChartData(result.chart_data)
            chartDataRef.current = result.chart_data

            return
          } else {

            throw new Error('Invalid chart data format')
          }
        } else {
          const errorText = await response.text()

          throw new Error(`Chart data request failed: ${response.status}`)
        }
      } catch (directError) {

      }
      
      // Fallback to technical analysis endpoint

      const response = await fetch(`${API_BASE_URL}/technical-analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbol: symbol,
          period: period
        })
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch chart data: ${response.status}`)
      }

      const result = await response.json()

      // Try to extract chart data from technical analysis result
      if (result.chart_data && result.chart_data.chart_data && Array.isArray(result.chart_data.chart_data)) {
        setChartData(result.chart_data.chart_data)
        chartDataRef.current = result.chart_data.chart_data

      } else if (result.chart_data && Array.isArray(result.chart_data)) {
        // Direct chart_data array
        setChartData(result.chart_data)
        chartDataRef.current = result.chart_data

      } else if (result.messages && result.messages.length > 0) {
        // Look for chart data in messages
        const chartMessage = result.messages.find((msg: any) => 
          msg.content && typeof msg.content === 'string' && msg.content.includes('chart_data')
        )
        
        if (chartMessage) {
          try {
            // Try to parse chart data from message content
            const content = chartMessage.content
            const chartMatch = content.match(/chart_data["\']?\s*:\s*(\[.*?\])/g)
            if (chartMatch) {
              const chartDataArray = JSON.parse(chartMatch[1])
              setChartData(chartDataArray)
              chartDataRef.current = chartDataArray

            } else {
              throw new Error('Could not extract chart data from technical analysis response')
            }
          } catch (parseError) {

            throw new Error('Could not parse chart data from technical analysis response')
          }
        } else {
          throw new Error('No chart data found in technical analysis response')
        }
      } else if (result.error) {
        throw new Error(result.error)
      } else {
        throw new Error('No chart data available from either endpoint')
      }
    } catch (err) {

      setError(err instanceof Error ? err.message : 'Failed to load chart data')
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch live price data
  const fetchLivePrice = async (symbol: string) => {
    try {
      const response = await getSingleStockPrice(symbol)
      if (response.success) {
        setLivePrice(response.data)
      }
    } catch (err) {

    }
  }

  // Initial data fetch
  useEffect(() => {
    if (stock && isOpen) {
      fetchChartData(stock.symbol, timePeriod)
      fetchLivePrice(stock.symbol)
    }
  }, [stock, isOpen, timePeriod])

  // Auto-refresh via REST only when polling is enabled
  useEffect(() => {
    if (!autoRefresh || !stock || !shouldPoll) return

    const interval = setInterval(() => {
      fetchLivePrice(stock.symbol)
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, stock, refreshInterval, shouldPoll])

  // Handle time period change
  const handleTimePeriodChange = (period: TimePeriod) => {
    setTimePeriod(period)
    if (stock) {
      fetchChartData(stock.symbol, period)
    }
  }

  // Handle chart type change
  const handleChartTypeChange = (chartType: ChartType) => {
    setActiveChart(chartType)
  }

  // Format time period for display
  const getTimePeriodLabel = (period: TimePeriod) => {
    const labels = {
      '1d': '1 Day',
      '5d': '5 Days',
      '1mo': '1 Month',
      '3mo': '3 Months',
      '6mo': '6 Months',
      '1y': '1 Year',
      '2y': '2 Years',
      '5y': '5 Years'
    }
    return labels[period]
  }

  if (!isOpen || !stock) return null

  const currentPrice = livePrice?.current_price || stock.current_price
  const priceChange = livePrice?.change || stock.change
  const priceChangePercent = livePrice?.change_percent || stock.change_percent
  const volume = livePrice?.volume ?? stock.volume ?? null
  const volumeDisplay = volume !== null && volume !== undefined ? volume.toLocaleString() : 'N/A'
  const marketStatus = livePrice?.market_status || stock.market_status

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-500" />
              <h2 className="text-2xl font-bold text-gray-900">
                {stock.symbol} - Live Chart
              </h2>
              <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                <WifiOff className="w-3 h-3" />
                <span>REST API</span>
              </div>
            </div>
            
            {/* Live Price Display */}
            <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg">
              <div className="flex items-center gap-2">
                {priceChange >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className="text-lg font-bold text-gray-900">
                  ${currentPrice.toFixed(2)}
                </span>
              </div>
              <div className={`text-sm font-medium ${
                priceChange >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
              </div>
              <div className="text-xs text-gray-500">
                Vol: {volumeDisplay}
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                marketStatus === 'open' 
                  ? 'bg-green-100 text-green-800'
                  : marketStatus === 'closed'
                  ? 'bg-gray-100 text-gray-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {marketStatus.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm ${
                autoRefresh 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <Activity className={`w-4 h-4 ${autoRefresh ? 'animate-pulse' : ''}`} />
              Auto-refresh
            </button>
            <button
              onClick={() => {
                if (stock) {
                  fetchChartData(stock.symbol, timePeriod)
                  fetchLivePrice(stock.symbol)
                }
              }}
              disabled={isLoading}
              className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Time Period Selector */}
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Time Period:</span>
            <div className="flex gap-1">
              {(['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y'] as TimePeriod[]).map((period) => (
                <button
                  key={period}
                  onClick={() => handleTimePeriodChange(period)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    timePeriod === period
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {getTimePeriodLabel(period)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chart Type Selector */}
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Chart Type:</span>
            <div className="flex gap-1">
              {[
                { type: 'price', label: 'Price Chart' },
                { type: 'rsi', label: 'RSI' },
                { type: 'macd', label: 'MACD' },
                { type: 'volume', label: 'Volume' }
              ].map(({ type, label }) => (
                <button
                  key={type}
                  onClick={() => handleChartTypeChange(type as ChartType)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    activeChart === type
                      ? 'bg-green-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chart Content */}
        <div className="p-6 overflow-auto max-h-[60vh]">
          {isLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                <p className="text-gray-600">Loading chart data...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="text-red-500 mb-4">❌</div>
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={() => stock && fetchChartData(stock.symbol, timePeriod)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : chartData.length > 0 ? (
            <div>
              {activeChart === 'price' && (
                <PriceChart
                  data={chartData}
                  symbol={stock.symbol}
                  period={timePeriod}
                  dateRange={{
                    start: chartData[0]?.date || '',
                    end: chartData[chartData.length - 1]?.date || ''
                  }}
                />
              )}
              {activeChart === 'rsi' && (
                <RSIChart
                  data={chartData}
                  symbol={stock.symbol}
                  period={timePeriod}
                />
              )}
              {activeChart === 'macd' && (
                <MACDChart
                  data={chartData}
                  symbol={stock.symbol}
                  period={timePeriod}
                />
              )}
              {activeChart === 'volume' && (
                <VolumeChart
                  data={chartData}
                  symbol={stock.symbol}
                  period={timePeriod}
                />
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <BarChart3 className="w-8 h-8 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No chart data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>
              <span className="font-medium">{stock.name}</span>
              <span className="mx-2">•</span>
              <span>{stock.exchange}</span>
              <span className="mx-2">•</span>
              <span>{stock.currency}</span>
            </div>
            <div>
              {autoRefresh && (
                <span className="flex items-center gap-1">
                  <Activity className="w-3 h-3 animate-pulse text-green-500" />
                  Auto-refreshing every {refreshInterval / 1000}s
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LiveStockChartModal
