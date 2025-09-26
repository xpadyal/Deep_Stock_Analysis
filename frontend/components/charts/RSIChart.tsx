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
  ReferenceLine
} from 'recharts'
import { ChartDataPoint } from '../../types/api'

interface RSIChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
}

const RSIChart: React.FC<RSIChartProps> = ({ data, symbol, period }) => {
  // Filter data to only include points with RSI values
  const rsiData = data.filter(point => point.rsi !== null && point.rsi !== undefined)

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

  const formatTooltipValue = (value: number) => {
    return [value.toFixed(2), 'RSI']
  }

  const currentRSI = rsiData[rsiData.length - 1]?.rsi || 50

  const getRSIStatus = (rsi: number) => {
    if (rsi > 70) return { status: 'Overbought', color: 'text-red-600' }
    if (rsi < 30) return { status: 'Oversold', color: 'text-green-600' }
    return { status: 'Neutral', color: 'text-gray-600' }
  }

  const rsiStatus = getRSIStatus(currentRSI)

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            {symbol} RSI (Relative Strength Index)
          </h3>
          <p className="text-sm text-gray-600">
            Momentum oscillator measuring speed and magnitude of price changes
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {currentRSI.toFixed(2)}
          </div>
          <div className={`text-sm font-medium ${rsiStatus.color}`}>
            {rsiStatus.status}
          </div>
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rsiData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              domain={[0, 100]}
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
            
            {/* Reference lines for overbought/oversold */}
            <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="5 5" strokeOpacity={0.7} />
            <ReferenceLine y={30} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.7} />
            <ReferenceLine y={50} stroke="#6b7280" strokeDasharray="2 2" strokeOpacity={0.5} />
            
            <Line 
              type="monotone" 
              dataKey="rsi" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* RSI Interpretation */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="font-medium text-red-800">Overbought (RSI &gt; 70)</div>
          <div className="text-red-600">Potential sell signal</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="font-medium text-gray-800">Neutral (30-70)</div>
          <div className="text-gray-600">No clear signal</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="font-medium text-green-800">Oversold (RSI &lt; 30)</div>
          <div className="text-green-600">Potential buy signal</div>
        </div>
      </div>
    </div>
  )
}

export default RSIChart