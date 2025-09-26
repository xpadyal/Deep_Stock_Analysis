'use client'

import React from 'react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ComposedChart,
  Bar,
  ReferenceLine
} from 'recharts'
import { ChartDataPoint } from '../../types/api'

interface MACDChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
}

const MACDChart: React.FC<MACDChartProps> = ({ data, symbol, period }) => {
  // Filter data to only include points with MACD values
  const macdData = data.filter(point => 
    point.macd !== null && 
    point.macd_signal !== null && 
    point.macd_histogram !== null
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
      case 'macd':
        return [value.toFixed(4), 'MACD']
      case 'macd_signal':
        return [value.toFixed(4), 'Signal']
      case 'macd_histogram':
        return [value.toFixed(4), 'Histogram']
      default:
        return [value.toFixed(4), name]
    }
  }

  const currentMACD = macdData[macdData.length - 1]?.macd || 0
  const currentSignal = macdData[macdData.length - 1]?.macd_signal || 0
  const currentHistogram = macdData[macdData.length - 1]?.macd_histogram || 0

  const getMACDSignal = () => {
    if (currentMACD > currentSignal && currentHistogram > 0) {
      return { signal: 'Bullish', color: 'text-green-600', bgColor: 'bg-green-100' }
    } else if (currentMACD < currentSignal && currentHistogram < 0) {
      return { signal: 'Bearish', color: 'text-red-600', bgColor: 'bg-red-100' }
    } else {
      return { signal: 'Neutral', color: 'text-gray-600', bgColor: 'bg-gray-100' }
    }
  }

  const macdSignal = getMACDSignal()

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            {symbol} MACD (Moving Average Convergence Divergence)
          </h3>
          <p className="text-sm text-gray-600">
            Trend-following momentum indicator showing relationship between two moving averages
          </p>
        </div>
        <div className="text-right">
          <div className={`text-sm font-medium ${macdSignal.color} ${macdSignal.bgColor} px-3 py-1 rounded-full`}>
            {macdSignal.signal}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            MACD: {currentMACD.toFixed(4)}
          </div>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={macdData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              yAxisId="macd"
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              yAxisId="histogram"
              orientation="right"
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
            
            {/* Zero line */}
            <ReferenceLine yAxisId="macd" y={0} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
            <ReferenceLine yAxisId="histogram" y={0} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
            
            {/* MACD Line */}
            <Line 
              yAxisId="macd"
              type="monotone" 
              dataKey="macd" 
              stroke="#2563eb" 
              strokeWidth={2}
              dot={false}
            />
            
            {/* Signal Line */}
            <Line 
              yAxisId="macd"
              type="monotone" 
              dataKey="macd_signal" 
              stroke="#f59e0b" 
              strokeWidth={2}
              dot={false}
            />
            
            {/* Histogram */}
            <Bar 
              yAxisId="histogram"
              dataKey="macd_histogram" 
              fill="#3b82f6"
              radius={[1, 1, 0, 0]}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* MACD Interpretation */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="font-medium text-blue-800">MACD Line</div>
          <div className="text-blue-600">Difference between 12-day and 26-day EMAs</div>
          <div className="text-blue-700 font-mono mt-1">{currentMACD.toFixed(4)}</div>
        </div>
        <div className="p-3 bg-yellow-50 rounded-lg">
          <div className="font-medium text-yellow-800">Signal Line</div>
          <div className="text-yellow-600">9-day EMA of the MACD line</div>
          <div className="text-yellow-700 font-mono mt-1">{currentSignal.toFixed(4)}</div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="font-medium text-gray-800 mb-2">MACD Interpretation:</div>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>Bullish:</strong> MACD above Signal, Histogram positive (green bars)</li>
          <li>• <strong>Bearish:</strong> MACD below Signal, Histogram negative (red bars)</li>
          <li>• <strong>Crossover:</strong> MACD crossing Signal line indicates potential trend change</li>
        </ul>
      </div>
    </div>
  )
}

export default MACDChart
