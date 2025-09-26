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
  EyeOff,
  Layers,
  Plus,
  X,
  Search,
  Star
} from 'lucide-react'
import { ChartDataPoint } from '../types/api'
import InlineIndicatorSelector from './InlineIndicatorSelector'
import { TECHNICAL_INDICATORS } from './TechnicalIndicatorsPanel'

interface UnifiedTechnicalChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
  selectedIndicators: string[]
  onIndicatorsChange: (indicators: string[]) => void
  className?: string
}

interface CandlestickProps {
  x: number
  y: number
  width: number
  height: number
  payload: any
}

// Custom Candlestick component
const Candlestick: React.FC<CandlestickProps> = ({ x, y, width, height, payload }) => {
  if (!payload || !payload.open || !payload.high || !payload.low || !payload.close) return null

  const { open, high, low, close } = payload
  const isGreen = close >= open
  const bodyHeight = Math.abs(close - open)
  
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

const UnifiedTechnicalChart: React.FC<UnifiedTechnicalChartProps> = ({
  data,
  symbol,
  period,
  selectedIndicators,
  onIndicatorsChange,
  className = ''
}) => {
  const [priceChartType, setPriceChartType] = useState<'candlestick' | 'ohlc' | 'line' | 'area'>('candlestick')
  const [showVolume, setShowVolume] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [colorScheme, setColorScheme] = useState<'classic' | 'modern' | 'minimal'>('classic')

  // Get all available indicators
  const allIndicators = useMemo(() => 
    Object.values(TECHNICAL_INDICATORS).flatMap(cat => 
      cat.indicators.map(ind => ({
        id: ind.id,
        name: ind.name,
        description: ind.description,
        category: cat.name,
        color: ind.color,
        popularity: ind.popularity as 'high' | 'medium' | 'low',
        difficulty: ind.difficulty as 'beginner' | 'intermediate' | 'advanced'
      }))
    ), []
  )

  // Organize indicators by their display requirements
  const indicatorGroups = useMemo(() => {
    const groups = {
      price: [] as string[],           // Price-based (moving averages, bollinger bands)
      priceOverlay: [] as string[],    // Price overlays (volume as bars)
      oscillators: [] as string[],     // 0-100 oscillators (RSI, Stochastic, MFI, ADX)
      macd: [] as string[],           // MACD-specific
      volume: [] as string[],         // Volume indicators (OBV)
      momentum: [] as string[],       // Momentum indicators (Williams %R, CCI)
      trend: [] as string[]           // Trend indicators (ADX components)
    }

    selectedIndicators.forEach(id => {
      switch (id) {
        // Price overlay indicators (shown on main price chart)
        case 'sma_20':
        case 'sma_50': 
        case 'sma_200':
        case 'ema_12':
        case 'ema_26':
        case 'ema_50':
        case 'bollinger_bands':
          groups.price.push(id)
          break
          
        // Volume bars overlaid on price chart
        case 'volume':
          groups.priceOverlay.push(id)
          break
          
        // 0-100 range oscillators (can be grouped together)
        case 'rsi':
        case 'stochastic':
        case 'mfi':
          groups.oscillators.push(id)
          break
          
        // MACD (has its own scale and components)
        case 'macd':
          groups.macd.push(id)
          break
          
        // Volume-based indicators (separate chart)
        case 'obv':
          groups.volume.push(id)
          break
          
        // Momentum indicators (can be negative, different from 0-100 oscillators)
        case 'williams_r':  // Range: -100 to 0
        case 'cci':         // Range: typically -200 to +200
          groups.momentum.push(id)
          break
          
        // Trend strength indicators (ADX is 0-100 but conceptually different)
        case 'adx':
          groups.trend.push(id)
          break
          
        // Default fallback
        default:
          groups.momentum.push(id)
      }
    })

    return groups
  }, [selectedIndicators])

  const formatXAxisTick = (tickItem: any) => {
    const date = new Date(tickItem)
    const periodDays = {
      '1d': 1, '5d': 5, '1mo': 30, '3mo': 90, '6mo': 180, 
      '1y': 365, '2y': 730, '5y': 1825
    }[period] || 365

    if (periodDays <= 5) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit' })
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
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  const getColorScheme = () => {
    const schemes = {
      classic: { bullish: '#10b981', bearish: '#ef4444', background: '#ffffff', grid: '#f0f0f0', text: '#374151' },
      modern: { bullish: '#06d6a0', bearish: '#f72585', background: '#1f2937', grid: '#374151', text: '#f9fafb' },
      minimal: { bullish: '#3b82f6', bearish: '#6b7280', background: '#ffffff', grid: '#e5e7eb', text: '#374151' }
    }
    return schemes[colorScheme]
  }

  const colors = getColorScheme()
  const latestPrice = data[data.length - 1]?.close || 0
  const priceChange = data.length > 1 ? latestPrice - (data[data.length - 2]?.close || 0) : 0
  const priceChangePercent = data.length > 1 ? (priceChange / (data[data.length - 2]?.close || latestPrice)) * 100 : 0

  const renderPriceChart = () => (
    <div className="h-96">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
          <XAxis 
            dataKey="date"
            tickFormatter={formatXAxisTick}
            stroke={colors.text}
            fontSize={12}
          />
          <YAxis 
            yAxisId="price"
            stroke={colors.text}
            fontSize={12}
            domain={['dataMin - 1', 'dataMax + 1']}
          />
          {showVolume && (
            <YAxis 
              yAxisId="volume"
              orientation="right"
              stroke={colors.text}
              fontSize={12}
              tickFormatter={(value) => {
                if (value >= 1000000) return (value / 1000000).toFixed(0) + 'M'
                if (value >= 1000) return (value / 1000).toFixed(0) + 'K'
                return value.toLocaleString()
              }}
            />
          )}
          
          <Tooltip 
            labelFormatter={formatTooltipLabel}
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
                      {priceChartType === 'candlestick' && (
                        <>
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
                        </>
                      )}
                      {payload.map((entry, index) => (
                        <div key={index} className="flex justify-between space-x-4">
                          <span className="text-gray-600">{entry.name}:</span>
                          <span className="font-medium" style={{ color: entry.color }}>
                            {entry.dataKey === 'volume' 
                              ? entry.value?.toLocaleString()
                              : `$${entry.value?.toFixed(2)}`
                            }
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              }
              return null
            }}
          />
          
          {/* Price Chart */}
          {priceChartType === 'candlestick' && (
            <Bar 
              yAxisId="price"
              dataKey="high" 
              shape={(props: any) => <Candlestick {...props} />}
              fill="transparent"
            />
          )}
          
          {priceChartType === 'line' && (
            <Line 
              yAxisId="price"
              type="monotone" 
              dataKey="close" 
              stroke={colors.bullish} 
              strokeWidth={2}
              dot={false}
              name="Close Price"
            />
          )}
          
          {priceChartType === 'area' && (
            <Area 
              yAxisId="price"
              type="monotone" 
              dataKey="close" 
              stroke={colors.bullish} 
              fill={colors.bullish}
              fillOpacity={0.3}
              strokeWidth={2}
              name="Close Price"
            />
          )}

          {/* Price-based Indicators */}
          {indicatorGroups.price.map(indicatorId => {
            const indicator = allIndicators.find(ind => ind.id === indicatorId)
            if (!indicator) return null

            if (indicatorId === 'bollinger_bands') {
              return (
                <React.Fragment key={indicatorId}>
                  <Line yAxisId="price" type="monotone" dataKey="bb_upper" stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 3" dot={false} name="BB Upper" />
                  <Line yAxisId="price" type="monotone" dataKey="bb_middle" stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 3" dot={false} name="BB Middle" />
                  <Line yAxisId="price" type="monotone" dataKey="bb_lower" stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 3" dot={false} name="BB Lower" />
                </React.Fragment>
              )
            }

            return (
              <Line 
                key={indicatorId}
                yAxisId="price"
                type="monotone" 
                dataKey={indicatorId} 
                stroke={indicator.color} 
                strokeWidth={1} 
                strokeDasharray="5 5"
                dot={false}
                name={indicator.name}
              />
            )
          })}

          {/* Volume */}
          {showVolume && indicatorGroups.priceOverlay.includes('volume') && (
            <Bar 
              yAxisId="volume"
              dataKey="volume" 
              fill={colors.bullish}
              fillOpacity={0.3}
              radius={[1, 1, 0, 0]}
              name="Volume"
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )

  const renderOscillatorChart = () => {
    if (indicatorGroups.oscillators.length === 0) return null

    return (
      <div className="h-48 mt-4">
        <div className="mb-2">
          <h4 className="text-sm font-medium text-gray-900">Oscillators (0-100)</h4>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke={colors.text}
              fontSize={10}
            />
            <YAxis 
              domain={[0, 100]}
              stroke={colors.text}
              fontSize={10}
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.grid}`,
                borderRadius: '8px'
              }}
            />
            
            {/* Reference lines */}
            <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />
            <ReferenceLine y={30} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
            <ReferenceLine y={50} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />

            {indicatorGroups.oscillators.map(indicatorId => {
              const indicator = allIndicators.find(ind => ind.id === indicatorId)
              if (!indicator) return null

              if (indicatorId === 'stochastic') {
                return (
                  <React.Fragment key={indicatorId}>
                    <Line type="monotone" dataKey="stochastic_k" stroke={indicator.color} strokeWidth={2} dot={false} name="%K" />
                    <Line type="monotone" dataKey="stochastic_d" stroke="#f59e0b" strokeWidth={2} dot={false} name="%D" />
                  </React.Fragment>
                )
              }

              return (
                <Line 
                  key={indicatorId}
                  type="monotone" 
                  dataKey={indicatorId} 
                  stroke={indicator.color} 
                  strokeWidth={2}
                  dot={false}
                  name={indicator.name}
                />
              )
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  const renderMACDChart = () => {
    if (indicatorGroups.macd.length === 0) return null

    return (
      <div className="h-48 mt-4">
        <div className="mb-2">
          <h4 className="text-sm font-medium text-gray-900">MACD</h4>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke={colors.text}
              fontSize={10}
            />
            <YAxis 
              stroke={colors.text}
              fontSize={10}
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.grid}`,
                borderRadius: '8px'
              }}
            />
            
            <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
            
            <Line type="monotone" dataKey="macd" stroke="#2563eb" strokeWidth={2} dot={false} name="MACD" />
            <Line type="monotone" dataKey="macd_signal" stroke="#f59e0b" strokeWidth={2} dot={false} name="Signal" />
            <Bar dataKey="macd_histogram" fill="#3b82f6" radius={[1, 1, 0, 0]} name="Histogram" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    )
  }

  const renderVolumeChart = () => {
    if (indicatorGroups.volume.length === 0) return null

    return (
      <div className="h-32 mt-4">
        <div className="mb-2">
          <h4 className="text-sm font-medium text-gray-900">Volume Indicators</h4>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke={colors.text}
              fontSize={10}
            />
            <YAxis 
              stroke={colors.text}
              fontSize={10}
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.grid}`,
                borderRadius: '8px'
              }}
            />

            {indicatorGroups.volume.map(indicatorId => {
              const indicator = allIndicators.find(ind => ind.id === indicatorId)
              if (!indicator) return null

              return (
                <Line 
                  key={indicatorId}
                  type="monotone" 
                  dataKey={indicatorId} 
                  stroke={indicator.color} 
                  strokeWidth={2}
                  dot={false}
                  name={indicator.name}
                />
              )
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  const renderMomentumChart = () => {
    if (indicatorGroups.momentum.length === 0) return null

    return (
      <div className="h-48 mt-4">
        <div className="mb-2">
          <h4 className="text-sm font-medium text-gray-900">Momentum Indicators</h4>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke={colors.text}
              fontSize={10}
            />
            <YAxis 
              stroke={colors.text}
              fontSize={10}
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.grid}`,
                borderRadius: '8px'
              }}
            />

            {/* Reference lines for Williams %R */}
            {indicatorGroups.momentum.includes('williams_r') && (
              <>
                <ReferenceLine y={-20} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />
                <ReferenceLine y={-80} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
              </>
            )}

            {/* Reference line for CCI */}
            {indicatorGroups.momentum.includes('cci') && (
              <>
                <ReferenceLine y={100} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />
                <ReferenceLine y={-100} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
                <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
              </>
            )}

            {indicatorGroups.momentum.map(indicatorId => {
              const indicator = allIndicators.find(ind => ind.id === indicatorId)
              if (!indicator) return null

              return (
                <Line 
                  key={indicatorId}
                  type="monotone" 
                  dataKey={indicatorId} 
                  stroke={indicator.color} 
                  strokeWidth={2}
                  dot={false}
                  name={indicator.name}
                />
              )
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  const renderTrendChart = () => {
    if (indicatorGroups.trend.length === 0) return null

    return (
      <div className="h-48 mt-4">
        <div className="mb-2">
          <h4 className="text-sm font-medium text-gray-900">Trend Strength (ADX)</h4>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke={colors.text}
              fontSize={10}
            />
            <YAxis 
              domain={[0, 100]}
              stroke={colors.text}
              fontSize={10}
            />
            <Tooltip 
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.grid}`,
                borderRadius: '8px'
              }}
            />
            
            {/* Reference lines for ADX interpretation */}
            <ReferenceLine y={25} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
            <ReferenceLine y={50} stroke="#f59e0b" strokeDasharray="5 5" strokeOpacity={0.7} />
            <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />

            {indicatorGroups.trend.includes('adx') && (
              <Line type="monotone" dataKey="adx" stroke="#8b5cf6" strokeWidth={2} dot={false} name="ADX" />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{symbol} Technical Analysis</h3>
            <div className="flex items-center space-x-4 mt-1">
              <span className="text-2xl font-bold text-gray-900">${latestPrice.toFixed(2)}</span>
              <span className={`text-sm font-medium ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)} ({priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            {period.toUpperCase()} • {priceChartType.toUpperCase()}
          </div>
        </div>

        {/* Chart Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
          {/* Chart Type */}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Chart:</span>
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              {[
                { type: 'candlestick', icon: <BarChart3 className="w-4 h-4" />, label: 'Candles' },
                { type: 'line', icon: <TrendingUp className="w-4 h-4" />, label: 'Line' },
                { type: 'area', icon: <Activity className="w-4 h-4" />, label: 'Area' }
              ].map(({ type, icon, label }) => (
                <button
                  key={type}
                  onClick={() => setPriceChartType(type as any)}
                  className={`px-3 py-1 text-sm flex items-center space-x-1 ${
                    priceChartType === type ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {icon}
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Display Options */}
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showVolume}
                onChange={(e) => setShowVolume(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Volume</span>
            </label>
            
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showGrid}
                onChange={(e) => setShowGrid(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Grid</span>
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
      </div>

      {/* Indicator Selector */}
      <div className="p-4 border-b border-gray-200">
        <InlineIndicatorSelector
          chartType="price"
          selectedIndicators={selectedIndicators}
          availableIndicators={allIndicators}
          onIndicatorsChange={onIndicatorsChange}
        />
      </div>

      {/* Charts */}
      <div className="p-4">
        {/* Main Price Chart */}
        {renderPriceChart()}
        
        {/* Secondary Charts */}
        {renderOscillatorChart()}
        {renderMACDChart()}
        {renderMomentumChart()}
        {renderTrendChart()}
        {renderVolumeChart()}
      </div>

      {/* Legend */}
      {selectedIndicators.length > 0 && (
        <div className="border-t border-gray-200 p-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            {selectedIndicators.map(indicatorId => {
              const indicator = allIndicators.find(ind => ind.id === indicatorId)
              if (!indicator) return null
              
              return (
                <div key={indicatorId} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-0.5"
                    style={{ backgroundColor: indicator.color }}
                  />
                  <span className="text-gray-600">{indicator.name}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default UnifiedTechnicalChart
