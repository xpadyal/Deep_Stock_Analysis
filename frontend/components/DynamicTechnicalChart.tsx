'use client'

import React, { useMemo } from 'react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Bar,
  Area
} from 'recharts'
import { ChartDataPoint } from '../types/api'
import { IndicatorConfig } from './TechnicalIndicatorsSelector'

interface DynamicTechnicalChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
  selectedIndicators: string[]
  indicators: IndicatorConfig[]
  chartType?: 'combined' | 'separate'
}

interface ChartGroup {
  id: string
  name: string
  yAxisId: string
  domain?: [number, number] | ['auto', 'auto']
  indicators: IndicatorConfig[]
  data: ChartDataPoint[]
}

const DynamicTechnicalChart: React.FC<DynamicTechnicalChartProps> = ({
  data,
  symbol,
  period,
  selectedIndicators,
  indicators,
  chartType = 'combined'
}) => {
  
  // Helper function to get group names
  const getGroupName = (groupId: string): string => {
    const names = {
      price: 'Price Chart',
      oscillator_0_100: 'Oscillators (0-100)',
      oscillator_williams: 'Williams %R',
      oscillator_cci: 'CCI',
      macd: 'MACD',
      volume: 'Volume',
      adx: 'ADX'
    }
    return names[groupId as keyof typeof names] || groupId
  }

  // Group indicators by their chart requirements
  const chartGroups = useMemo((): ChartGroup[] => {
    const groups: { [key: string]: ChartGroup } = {}
    
    // Create groups based on indicator types and ranges
    selectedIndicators.forEach(indicatorId => {
      const indicator = indicators.find(ind => ind.id === indicatorId)
      if (!indicator) return
      
      let groupId = 'price' // Default group
      let domain: [number, number] | ['auto', 'auto'] = ['auto', 'auto']
      
      // Determine which group this indicator belongs to
      switch (indicator.id) {
        case 'rsi':
          groupId = 'oscillator_0_100'
          domain = [0, 100]
          break
        case 'stochastic':
          groupId = 'oscillator_0_100'
          domain = [0, 100]
          break
        case 'williams_r':
          groupId = 'oscillator_williams'
          domain = [-100, 0]
          break
        case 'cci':
          groupId = 'oscillator_cci'
          domain = [-200, 200]
          break
        case 'mfi':
          groupId = 'oscillator_0_100'
          domain = [0, 100]
          break
        case 'macd':
          groupId = 'macd'
          break
        case 'obv':
          groupId = 'volume'
          break
        case 'volume':
          // Volume is now integrated into price chart, skip separate grouping
          return
        case 'adx':
          groupId = 'oscillator_0_100'
          domain = [0, 100]
          break
        default:
          groupId = 'price' // Price-based indicators (MA, BB, etc.)
      }
      
      if (!groups[groupId]) {
        groups[groupId] = {
          id: groupId,
          name: getGroupName(groupId),
          yAxisId: groupId,
          domain,
          indicators: [],
          data
        }
      }
      
      groups[groupId].indicators.push(indicator)
    })
    
    return Object.values(groups)
  }, [selectedIndicators, indicators, data])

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

  const getIndicatorValue = (dataPoint: ChartDataPoint, indicatorId: string): number | null => {
    switch (indicatorId) {
      case 'sma_20': return dataPoint.sma_20 ?? null
      case 'sma_50': return dataPoint.sma_50 ?? null
      case 'sma_200': return dataPoint.sma_200 ?? null
      case 'ema_12': return dataPoint.ema_12 ?? null
      case 'ema_26': return dataPoint.ema_26 ?? null
      case 'ema_50': return dataPoint.ema_50 ?? null
      case 'rsi': return dataPoint.rsi ?? null
      case 'macd': return dataPoint.macd ?? null
      case 'macd_signal': return dataPoint.macd_signal ?? null
      case 'macd_histogram': return dataPoint.macd_histogram ?? null
      case 'stochastic_k': return dataPoint.stochastic_k ?? null
      case 'stochastic_d': return dataPoint.stochastic_d ?? null
      case 'williams_r': return dataPoint.williams_r ?? null
      case 'cci': return dataPoint.cci ?? null
      case 'mfi': return dataPoint.mfi ?? null
      case 'obv': return dataPoint.obv ?? null
      case 'volume': return dataPoint.volume ?? null
      case 'bb_upper': return dataPoint.bb_upper ?? null
      case 'bb_middle': return dataPoint.bb_middle ?? null
      case 'bb_lower': return dataPoint.bb_lower ?? null
      case 'close': return dataPoint.close ?? null
      case 'adx': return dataPoint.adx ?? null
      default: return null
    }
  }

  const formatTooltipValue = (value: number, indicatorId: string): [string, string] => {
    const formatters = {
      price: (v: number) => `$${v.toFixed(2)}`,
      percent: (v: number) => `${v.toFixed(2)}%`,
      volume: (v: number) => {
        if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`
        if (v >= 1000) return `${(v / 1000).toFixed(1)}K`
        return v.toLocaleString()
      },
      decimal: (v: number) => v.toFixed(4)
    }

    const indicatorNames = {
      sma_20: 'SMA 20',
      sma_50: 'SMA 50', 
      sma_200: 'SMA 200',
      ema_12: 'EMA 12',
      ema_26: 'EMA 26',
      ema_50: 'EMA 50',
      rsi: 'RSI',
      macd: 'MACD',
      macd_signal: 'Signal',
      macd_histogram: 'Histogram',
      stochastic_k: '%K',
      stochastic_d: '%D',
      williams_r: 'Williams %R',
      cci: 'CCI',
      mfi: 'MFI',
      obv: 'OBV',
      volume: 'Volume',
      bb_upper: 'BB Upper',
      bb_middle: 'BB Middle',
      bb_lower: 'BB Lower',
      close: 'Close Price',
      adx: 'ADX'
    }

    const name = indicatorNames[indicatorId as keyof typeof indicatorNames] || indicatorId
    
    if (['volume', 'obv'].includes(indicatorId)) {
      return [formatters.volume(value), name]
    } else if (['macd', 'macd_signal', 'macd_histogram'].includes(indicatorId)) {
      return [formatters.decimal(value), name]
    } else if (indicatorId.includes('sma') || indicatorId.includes('ema') || indicatorId.includes('bb') || indicatorId === 'close') {
      return [formatters.price(value), name]
    } else {
      return [formatters.percent(value), name]
    }
  }

  const renderChart = (group: ChartGroup) => {
    const hasVolumeData = group.indicators.some(ind => ['volume', 'obv'].includes(ind.id))
    const hasBarsData = group.indicators.some(ind => ind.chartType === 'bar')
    
    const ChartComponent = hasBarsData ? ComposedChart : LineChart
    
    return (
      <div key={group.id} className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="mb-4">
          <h3 className="text-xl font-semibold text-gray-900">
            {symbol} - {group.name}
          </h3>
          <p className="text-sm text-gray-600">
            {group.indicators.map(ind => ind.name).join(', ')}
          </p>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ChartComponent data={group.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date"
                tickFormatter={formatXAxisTick}
                stroke="#666"
                fontSize={12}
              />
              <YAxis 
                yAxisId={group.yAxisId}
                domain={group.domain}
                stroke="#666"
                fontSize={12}
              />
              <Tooltip 
                labelFormatter={formatTooltipLabel}
                formatter={(value: number, name: string) => formatTooltipValue(value, name)}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              
              {/* Reference lines for oscillators */}
              {group.id === 'oscillator_0_100' && (
                <>
                  <ReferenceLine yAxisId={group.yAxisId} y={70} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />
                  <ReferenceLine yAxisId={group.yAxisId} y={30} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
                  <ReferenceLine yAxisId={group.yAxisId} y={50} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
                </>
              )}
              
              {group.id === 'oscillator_williams' && (
                <>
                  <ReferenceLine yAxisId={group.yAxisId} y={-20} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />
                  <ReferenceLine yAxisId={group.yAxisId} y={-80} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
                </>
              )}
              
              {group.id === 'macd' && (
                <ReferenceLine yAxisId={group.yAxisId} y={0} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
              )}

              {/* Render indicators */}
              {group.indicators.map(indicator => {
                if (indicator.chartType === 'bar') {
                  return (
                    <Bar
                      key={indicator.id}
                      yAxisId={group.yAxisId}
                      dataKey={indicator.id}
                      fill={indicator.color}
                      radius={[1, 1, 0, 0]}
                    />
                  )
                } else if (indicator.chartType === 'area') {
                  // Special handling for Bollinger Bands
                  if (indicator.id === 'bollinger_bands') {
                    return (
                      <React.Fragment key={indicator.id}>
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="bb_upper"
                          stroke={indicator.color}
                          strokeWidth={1}
                          strokeDasharray="3 3"
                          dot={false}
                        />
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="bb_middle"
                          stroke={indicator.color}
                          strokeWidth={1}
                          strokeDasharray="3 3"
                          dot={false}
                        />
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="bb_lower"
                          stroke={indicator.color}
                          strokeWidth={1}
                          strokeDasharray="3 3"
                          dot={false}
                        />
                      </React.Fragment>
                    )
                  }
                  return (
                    <Area
                      key={indicator.id}
                      yAxisId={group.yAxisId}
                      type="monotone"
                      dataKey={indicator.id}
                      stroke={indicator.color}
                      fill={indicator.color}
                      fillOpacity={0.3}
                    />
                  )
                } else {
                  // Special handling for complex indicators
                  if (indicator.id === 'macd') {
                    return (
                      <React.Fragment key={indicator.id}>
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="macd"
                          stroke={indicator.color}
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="macd_signal"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          dot={false}
                        />
                        {hasBarsData && (
                          <Bar
                            yAxisId={group.yAxisId}
                            dataKey="macd_histogram"
                            fill="#3b82f6"
                            radius={[1, 1, 0, 0]}
                          />
                        )}
                      </React.Fragment>
                    )
                  } else if (indicator.id === 'stochastic') {
                    return (
                      <React.Fragment key={indicator.id}>
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="stochastic_k"
                          stroke={indicator.color}
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          yAxisId={group.yAxisId}
                          type="monotone"
                          dataKey="stochastic_d"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          dot={false}
                        />
                      </React.Fragment>
                    )
                  } else {
                    // Standard line chart
                    const dataKey = indicator.id === 'volume' ? 'volume' : indicator.id
                    const strokeDash = indicator.id.includes('sma') || indicator.id.includes('ema') ? "5 5" : "0"
                    
                    return (
                      <Line
                        key={indicator.id}
                        yAxisId={group.yAxisId}
                        type="monotone"
                        dataKey={dataKey}
                        stroke={indicator.color}
                        strokeWidth={2}
                        strokeDasharray={strokeDash}
                        dot={false}
                      />
                    )
                  }
                }
              })}
            </ChartComponent>
          </ResponsiveContainer>
        </div>

        {/* Indicator Legend */}
        <div className="mt-4 flex flex-wrap gap-3">
          {group.indicators.map(indicator => (
            <div key={indicator.id} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: indicator.color }}
              />
              <span className="text-sm text-gray-700">{indicator.name}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (chartGroups.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">No Indicators Selected</h3>
        <p className="text-gray-600">
          Please select technical indicators from the selector above to display charts.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {chartGroups.map(group => renderChart(group))}
    </div>
  )
}

export default DynamicTechnicalChart
