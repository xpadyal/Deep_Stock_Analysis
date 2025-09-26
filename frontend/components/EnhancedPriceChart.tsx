'use client'

import React, { useState, useMemo } from 'react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
  Bar,
  BarChart,
  ComposedChart
} from 'recharts'
import { 
  TrendingUp,
  BarChart3,
  Activity,
  Minus,
  Settings,
  Palette,
  Eye,
  EyeOff
} from 'lucide-react'
import { ChartDataPoint } from '../types/api'

interface EnhancedPriceChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
  selectedIndicators: string[]
  className?: string
}

interface CandlestickProps {
  x: number
  y: number
  width: number
  height: number
  payload: any
}

// Custom Candlestick component for Recharts
const Candlestick: React.FC<CandlestickProps> = ({ x, y, width, height, payload }) => {
  if (!payload || !payload.open || !payload.high || !payload.low || !payload.close) return null

  const { open, high, low, close } = payload
  const isGreen = close >= open
  const bodyHeight = Math.abs(close - open)
  const bodyY = Math.min(open, close)
  
  // Scale factors for the chart
  const priceRange = high - low
  const pixelPerPrice = height / priceRange
  
  const wickTop = (high - Math.max(open, close)) * pixelPerPrice
  const wickBottom = (Math.min(open, close) - low) * pixelPerPrice
  const candleBodyHeight = bodyHeight * pixelPerPrice
  const candleBodyY = y + (high - Math.max(open, close)) * pixelPerPrice

  return (
    <g>
      {/* Upper wick */}
      <line
        x1={x + width / 2}
        y1={y}
        x2={x + width / 2}
        y2={candleBodyY}
        stroke={isGreen ? '#10b981' : '#ef4444'}
        strokeWidth={1}
      />
      
      {/* Lower wick */}
      <line
        x1={x + width / 2}
        y1={candleBodyY + candleBodyHeight}
        x2={x + width / 2}
        y2={y + height}
        stroke={isGreen ? '#10b981' : '#ef4444'}
        strokeWidth={1}
      />
      
      {/* Candle body */}
      <rect
        x={x + width * 0.2}
        y={candleBodyY}
        width={width * 0.6}
        height={Math.max(candleBodyHeight, 1)}
        fill={isGreen ? '#10b981' : '#ef4444'}
        stroke={isGreen ? '#059669' : '#dc2626'}
        strokeWidth={1}
      />
    </g>
  )
}

const EnhancedPriceChart: React.FC<EnhancedPriceChartProps> = ({
  data,
  symbol,
  period,
  selectedIndicators,
  className = ''
}) => {
  const [chartType, setChartType] = useState<'candlestick' | 'ohlc' | 'line' | 'area' | 'mountain'>('candlestick')
  const [showVolume, setShowVolume] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [showCrosshair, setShowCrosshair] = useState(true)
  const [colorScheme, setColorScheme] = useState<'classic' | 'modern' | 'minimal'>('classic')
  const [showMovingAverages, setShowMovingAverages] = useState(true)
  const [showBollingerBands, setShowBollingerBands] = useState(false)
  const [priceScale, setPriceScale] = useState<'linear' | 'log'>('linear')

  // Filter data and prepare for charts
  const chartData = useMemo(() => {
    return data.filter(point => 
      point.open && point.high && point.low && point.close
    )
  }, [data])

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
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatTooltipValue = (value: number, name: string) => {
    const formatters = {
      price: (v: number) => [`$${v.toFixed(2)}`, name],
      volume: (v: number) => {
        if (v >= 1000000) return [`${(v / 1000000).toFixed(1)}M`, 'Volume']
        if (v >= 1000) return [`${(v / 1000).toFixed(1)}K`, 'Volume']
        return [v.toLocaleString(), 'Volume']
      }
    }

    if (name === 'volume') return formatters.volume(value)
    return formatters.price(value)
  }

  const getColorScheme = () => {
    const schemes = {
      classic: {
        bullish: '#10b981',
        bearish: '#ef4444',
        background: '#ffffff',
        grid: '#f0f0f0',
        text: '#374151'
      },
      modern: {
        bullish: '#06d6a0',
        bearish: '#f72585',
        background: '#1f2937',
        grid: '#374151',
        text: '#f9fafb'
      },
      minimal: {
        bullish: '#3b82f6',
        bearish: '#6b7280',
        background: '#ffffff',
        grid: '#e5e7eb',
        text: '#374151'
      }
    }
    return schemes[colorScheme]
  }

  const colors = getColorScheme()

  const renderChartControls = () => (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
      {/* Chart Type Selector */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-700">Chart Type:</span>
        <div className="flex border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => setChartType('candlestick')}
            className={`px-3 py-1 text-sm flex items-center space-x-1 ${
              chartType === 'candlestick' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Candlestick Chart"
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Candles</span>
          </button>
          <button
            onClick={() => setChartType('ohlc')}
            className={`px-3 py-1 text-sm flex items-center space-x-1 ${
              chartType === 'ohlc' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="OHLC Bars"
          >
            <Minus className="w-4 h-4" />
            <span className="hidden sm:inline">OHLC</span>
          </button>
          <button
            onClick={() => setChartType('line')}
            className={`px-3 py-1 text-sm flex items-center space-x-1 ${
              chartType === 'line' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Line Chart"
          >
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline">Line</span>
          </button>
          <button
            onClick={() => setChartType('area')}
            className={`px-3 py-1 text-sm flex items-center space-x-1 ${
              chartType === 'area' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Area Chart"
          >
            <Activity className="w-4 h-4" />
            <span className="hidden sm:inline">Area</span>
          </button>
          <button
            onClick={() => setChartType('mountain')}
            className={`px-3 py-1 text-sm flex items-center space-x-1 ${
              chartType === 'mountain' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Mountain Chart"
          >
            <Activity className="w-4 h-4" />
            <span className="hidden sm:inline">Mountain</span>
          </button>
        </div>
      </div>

      {/* Display Options */}
      <div className="flex items-center space-x-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={showMovingAverages}
            onChange={(e) => setShowMovingAverages(e.target.checked)}
            className="rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Moving Averages</span>
        </label>
        
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={showBollingerBands}
            onChange={(e) => setShowBollingerBands(e.target.checked)}
            className="rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Bollinger Bands</span>
        </label>

        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={showVolume}
            onChange={(e) => setShowVolume(e.target.checked)}
            className="rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Volume</span>
        </label>
      </div>

      {/* Color Scheme */}
      <div className="flex items-center space-x-2">
        <Palette className="w-4 h-4 text-gray-600" />
        <select
          value={colorScheme}
          onChange={(e) => setColorScheme(e.target.value as any)}
          className="text-sm border border-gray-300 rounded px-2 py-1"
        >
          <option value="classic">Classic</option>
          <option value="modern">Modern</option>
          <option value="minimal">Minimal</option>
        </select>
      </div>
    </div>
  )

  const renderCustomCandlestickChart = () => (
    <ComposedChart data={chartData}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
      <XAxis 
        dataKey="date"
        tickFormatter={formatXAxisTick}
        stroke={colors.text}
        fontSize={12}
      />
      <YAxis 
        stroke={colors.text}
        fontSize={12}
        domain={['dataMin - 1', 'dataMax + 1']}
      />
      <Tooltip 
        labelFormatter={formatTooltipLabel}
        formatter={formatTooltipValue}
        contentStyle={{
          backgroundColor: colors.background,
          border: `1px solid ${colors.grid}`,
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}
        content={({ active, payload, label }) => {
          if (active && payload && payload.length > 0) {
            const data = payload[0].payload
            return (
              <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
                <p className="font-medium text-gray-900">{formatTooltipLabel(String(label || ''))}</p>
                <div className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between space-x-4">
                    <span className="text-gray-600">Open:</span>
                    <span className="font-medium">${data.open?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between space-x-4">
                    <span className="text-gray-600">High:</span>
                    <span className="font-medium text-green-600">${data.high?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between space-x-4">
                    <span className="text-gray-600">Low:</span>
                    <span className="font-medium text-red-600">${data.low?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between space-x-4">
                    <span className="text-gray-600">Close:</span>
                    <span className="font-medium">${data.close?.toFixed(2)}</span>
                  </div>
                  {showVolume && (
                    <div className="flex justify-between space-x-4 pt-1 border-t border-gray-200">
                      <span className="text-gray-600">Volume:</span>
                      <span className="font-medium">{data.volume?.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            )
          }
          return null
        }}
      />
      
      {/* Moving Averages */}
      {showMovingAverages && selectedIndicators.includes('sma_20') && (
        <Line 
          type="monotone" 
          dataKey="sma_20" 
          stroke="#f59e0b" 
          strokeWidth={1} 
          strokeDasharray="5 5"
          dot={false}
          name="SMA 20"
        />
      )}
      
      {showMovingAverages && selectedIndicators.includes('sma_50') && (
        <Line 
          type="monotone" 
          dataKey="sma_50" 
          stroke="#10b981" 
          strokeWidth={1} 
          strokeDasharray="5 5"
          dot={false}
          name="SMA 50"
        />
      )}

      {/* Bollinger Bands */}
      {showBollingerBands && selectedIndicators.includes('bollinger_bands') && (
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
      
      {/* Custom Candlesticks */}
      <Bar 
        dataKey="high" 
        shape={(props: any) => <Candlestick {...props} />}
        fill="transparent"
      />
    </ComposedChart>
  )

  const renderOHLCChart = () => (
    <ComposedChart data={chartData}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
      <XAxis 
        dataKey="date"
        tickFormatter={formatXAxisTick}
        stroke={colors.text}
        fontSize={12}
      />
      <YAxis 
        stroke={colors.text}
        fontSize={12}
        domain={['dataMin - 1', 'dataMax + 1']}
      />
      <Tooltip 
        labelFormatter={formatTooltipLabel}
        formatter={formatTooltipValue}
        contentStyle={{
          backgroundColor: colors.background,
          border: `1px solid ${colors.grid}`,
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}
      />
      
      {/* OHLC Bars - represented as custom bars */}
      <Bar 
        dataKey="high" 
        fill="transparent"
        shape={(props: any) => {
          const { x, y, width, height, payload } = props
          if (!payload) return <></>
          
          const { open, high, low, close } = payload
          const isGreen = close >= open
          const color = isGreen ? colors.bullish : colors.bearish
          
          return (
            <g>
              {/* Main vertical line */}
              <line
                x1={x + width / 2}
                y1={y}
                x2={x + width / 2}
                y2={y + height}
                stroke={color}
                strokeWidth={2}
              />
              {/* Open tick (left) */}
              <line
                x1={x}
                y1={y + (height * 0.3)}
                x2={x + width / 2}
                y2={y + (height * 0.3)}
                stroke={color}
                strokeWidth={2}
              />
              {/* Close tick (right) */}
              <line
                x1={x + width / 2}
                y1={y + (height * 0.7)}
                x2={x + width}
                y2={y + (height * 0.7)}
                stroke={color}
                strokeWidth={2}
              />
            </g>
          )
        }}
      />
      
      {/* Moving Averages */}
      {showMovingAverages && selectedIndicators.includes('sma_20') && (
        <Line 
          type="monotone" 
          dataKey="sma_20" 
          stroke="#f59e0b" 
          strokeWidth={1} 
          strokeDasharray="5 5"
          dot={false}
        />
      )}
    </ComposedChart>
  )

  const renderLineChart = () => (
    <LineChart data={chartData}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
      <XAxis 
        dataKey="date"
        tickFormatter={formatXAxisTick}
        stroke={colors.text}
        fontSize={12}
      />
      <YAxis 
        stroke={colors.text}
        fontSize={12}
        domain={['dataMin - 1', 'dataMax + 1']}
      />
      <Tooltip 
        labelFormatter={formatTooltipLabel}
        formatter={formatTooltipValue}
        contentStyle={{
          backgroundColor: colors.background,
          border: `1px solid ${colors.grid}`,
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}
      />
      
      <Line 
        type="monotone" 
        dataKey="close" 
        stroke={colors.bullish} 
        strokeWidth={2}
        dot={false}
        name="Close Price"
      />
      
      {/* Moving Averages */}
      {showMovingAverages && selectedIndicators.includes('sma_20') && (
        <Line 
          type="monotone" 
          dataKey="sma_20" 
          stroke="#f59e0b" 
          strokeWidth={1} 
          strokeDasharray="5 5"
          dot={false}
          name="SMA 20"
        />
      )}
      
      {showMovingAverages && selectedIndicators.includes('sma_50') && (
        <Line 
          type="monotone" 
          dataKey="sma_50" 
          stroke="#10b981" 
          strokeWidth={1} 
          strokeDasharray="5 5"
          dot={false}
          name="SMA 50"
        />
      )}
    </LineChart>
  )

  const renderAreaChart = () => (
    <AreaChart data={chartData}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
      <XAxis 
        dataKey="date"
        tickFormatter={formatXAxisTick}
        stroke={colors.text}
        fontSize={12}
      />
      <YAxis 
        stroke={colors.text}
        fontSize={12}
        domain={['dataMin - 1', 'dataMax + 1']}
      />
      <Tooltip 
        labelFormatter={formatTooltipLabel}
        formatter={formatTooltipValue}
        contentStyle={{
          backgroundColor: colors.background,
          border: `1px solid ${colors.grid}`,
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}
      />
      
      <Area 
        type="monotone" 
        dataKey="close" 
        stroke={colors.bullish} 
        fill={colors.bullish}
        fillOpacity={0.3}
        strokeWidth={2}
        name="Close Price"
      />
      
      {/* Moving Averages */}
      {showMovingAverages && selectedIndicators.includes('sma_20') && (
        <Line 
          type="monotone" 
          dataKey="sma_20" 
          stroke="#f59e0b" 
          strokeWidth={1} 
          strokeDasharray="5 5"
          dot={false}
          name="SMA 20"
        />
      )}
    </AreaChart>
  )

  const renderChart = () => {
    switch (chartType) {
      case 'candlestick':
        return renderCustomCandlestickChart()
      case 'ohlc':
        return renderOHLCChart()
      case 'line':
        return renderLineChart()
      case 'area':
      case 'mountain':
        return renderAreaChart()
      default:
        return renderLineChart()
    }
  }

  const latestPrice = chartData[chartData.length - 1]?.close || 0
  const priceChange = chartData.length > 1 ? 
    latestPrice - chartData[chartData.length - 2]?.close || 0 : 0
  const priceChangePercent = chartData.length > 1 ? 
    (priceChange / (chartData[chartData.length - 2]?.close || latestPrice)) * 100 : 0

  return (
    <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {symbol} Price Chart
            </h3>
            <div className="flex items-center space-x-4 mt-1">
              <span className="text-2xl font-bold text-gray-900">
                ${latestPrice.toFixed(2)}
              </span>
              <span className={`text-sm font-medium ${
                priceChange >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)} 
                ({priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            {period.toUpperCase()} • {chartType.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Chart Controls */}
      {renderChartControls()}

      {/* Chart */}
      <div className="p-4">
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
        
        {/* Volume Chart */}
        {showVolume && (
          <div className="h-24 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis 
                  dataKey="date"
                  tickFormatter={formatXAxisTick}
                  stroke={colors.text}
                  fontSize={10}
                />
                <YAxis 
                  tickFormatter={(value) => {
                    if (value >= 1000000) return (value / 1000000).toFixed(0) + 'M'
                    if (value >= 1000) return (value / 1000).toFixed(0) + 'K'
                    return value.toLocaleString()
                  }}
                  stroke={colors.text}
                  fontSize={10}
                />
                <Tooltip 
                  formatter={formatTooltipValue}
                  labelFormatter={formatTooltipLabel}
                />
                <Bar 
                  dataKey="volume" 
                  fill={colors.bullish}
                  fillOpacity={0.7}
                  radius={[1, 1, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Chart Legend */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {showMovingAverages && (
            <>
              {selectedIndicators.includes('sma_20') && (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-yellow-500"></div>
                  <span className="text-gray-600">SMA 20</span>
                </div>
              )}
              {selectedIndicators.includes('sma_50') && (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-green-500"></div>
                  <span className="text-gray-600">SMA 50</span>
                </div>
              )}
            </>
          )}
          {showBollingerBands && selectedIndicators.includes('bollinger_bands') && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-purple-500" style={{ borderStyle: 'dashed' }}></div>
              <span className="text-gray-600">Bollinger Bands</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EnhancedPriceChart
