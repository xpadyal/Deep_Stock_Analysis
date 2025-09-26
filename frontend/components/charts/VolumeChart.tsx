'use client'

import React from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts'
import { ChartDataPoint } from '../../types/api'

interface VolumeChartProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
}

const VolumeChart: React.FC<VolumeChartProps> = ({ data, symbol, period }) => {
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
    if (value >= 1000000) {
      return [(value / 1000000).toFixed(1) + 'M', 'Volume']
    } else if (value >= 1000) {
      return [(value / 1000).toFixed(1) + 'K', 'Volume']
    }
    return [value.toLocaleString(), 'Volume']
  }

  // Calculate average volume for reference line
  const avgVolume = data.reduce((sum, point) => sum + point.volume, 0) / data.length

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-gray-900">
          {symbol} Volume Chart
        </h3>
        <p className="text-sm text-gray-600">
          Trading volume over {period} period
        </p>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              tickFormatter={(value) => {
                if (value >= 1000000) return (value / 1000000).toFixed(0) + 'M'
                if (value >= 1000) return (value / 1000).toFixed(0) + 'K'
                return value.toLocaleString()
              }}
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
            
            <Bar 
              dataKey="volume" 
              fill="#3b82f6"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Summary */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div className="text-center">
          <div className="font-medium text-gray-900">
            {Math.round(data.reduce((sum, d) => sum + d.volume, 0)).toLocaleString()}
          </div>
          <div className="text-gray-600">Total Volume</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">
            {Math.round(avgVolume).toLocaleString()}
          </div>
          <div className="text-gray-600">Average Volume</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">
            {Math.max(...data.map(d => d.volume)).toLocaleString()}
          </div>
          <div className="text-gray-600">Peak Volume</div>
        </div>
      </div>
    </div>
  )
}

export default VolumeChart
