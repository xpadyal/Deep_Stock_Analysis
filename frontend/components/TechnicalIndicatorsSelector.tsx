'use client'

import React, { useState, useMemo } from 'react'
import { Search, ChevronDown, ChevronRight, Eye, EyeOff, Settings } from 'lucide-react'

// Define all available technical indicators grouped by category
export interface IndicatorConfig {
  id: string
  name: string
  description: string
  category: 'trend' | 'momentum' | 'volume' | 'volatility' | 'support_resistance'
  chartType: 'line' | 'area' | 'bar' | 'candlestick'
  color: string
  enabled: boolean
  parameters?: { [key: string]: number }
}

export interface IndicatorCategory {
  id: string
  name: string
  description: string
  expanded: boolean
  indicators: IndicatorConfig[]
}

const defaultIndicators: IndicatorCategory[] = [
  {
    id: 'trend',
    name: 'Trend Indicators',
    description: 'Indicators that help identify market direction and trend strength',
    expanded: true,
    indicators: [
      {
        id: 'sma_20',
        name: 'SMA 20',
        description: 'Simple Moving Average (20 periods)',
        category: 'trend',
        chartType: 'line',
        color: '#f59e0b',
        enabled: true,
        parameters: { period: 20 }
      },
      {
        id: 'sma_50',
        name: 'SMA 50',
        description: 'Simple Moving Average (50 periods)',
        category: 'trend',
        chartType: 'line',
        color: '#10b981',
        enabled: true,
        parameters: { period: 50 }
      },
      {
        id: 'sma_200',
        name: 'SMA 200',
        description: 'Simple Moving Average (200 periods)',
        category: 'trend',
        chartType: 'line',
        color: '#ef4444',
        enabled: false,
        parameters: { period: 200 }
      },
      {
        id: 'ema_12',
        name: 'EMA 12',
        description: 'Exponential Moving Average (12 periods)',
        category: 'trend',
        chartType: 'line',
        color: '#3b82f6',
        enabled: false,
        parameters: { period: 12 }
      },
      {
        id: 'ema_26',
        name: 'EMA 26',
        description: 'Exponential Moving Average (26 periods)',
        category: 'trend',
        chartType: 'line',
        color: '#8b5cf6',
        enabled: false,
        parameters: { period: 26 }
      },
      {
        id: 'ema_50',
        name: 'EMA 50',
        description: 'Exponential Moving Average (50 periods)',
        category: 'trend',
        chartType: 'line',
        color: '#06b6d4',
        enabled: false,
        parameters: { period: 50 }
      },
      {
        id: 'adx',
        name: 'ADX',
        description: 'Average Directional Index - Trend strength indicator',
        category: 'trend',
        chartType: 'line',
        color: '#f97316',
        enabled: false,
        parameters: { period: 14 }
      }
    ]
  },
  {
    id: 'momentum',
    name: 'Momentum Indicators',
    description: 'Oscillators that measure the rate of price changes',
    expanded: false,
    indicators: [
      {
        id: 'rsi',
        name: 'RSI',
        description: 'Relative Strength Index - Momentum oscillator (0-100)',
        category: 'momentum',
        chartType: 'line',
        color: '#8b5cf6',
        enabled: true,
        parameters: { period: 14 }
      },
      {
        id: 'macd',
        name: 'MACD',
        description: 'Moving Average Convergence Divergence',
        category: 'momentum',
        chartType: 'line',
        color: '#2563eb',
        enabled: true,
        parameters: { fast: 12, slow: 26, signal: 9 }
      },
      {
        id: 'stochastic',
        name: 'Stochastic',
        description: 'Stochastic Oscillator (%K and %D lines)',
        category: 'momentum',
        chartType: 'line',
        color: '#dc2626',
        enabled: false,
        parameters: { k_period: 14, d_period: 3 }
      },
      {
        id: 'williams_r',
        name: 'Williams %R',
        description: 'Williams Percent Range - Momentum indicator',
        category: 'momentum',
        chartType: 'line',
        color: '#059669',
        enabled: false,
        parameters: { period: 14 }
      },
      {
        id: 'cci',
        name: 'CCI',
        description: 'Commodity Channel Index - Cyclical momentum',
        category: 'momentum',
        chartType: 'line',
        color: '#7c3aed',
        enabled: false,
        parameters: { period: 20 }
      },
      {
        id: 'mfi',
        name: 'MFI',
        description: 'Money Flow Index - Volume-weighted RSI',
        category: 'momentum',
        chartType: 'line',
        color: '#be185d',
        enabled: false,
        parameters: { period: 14 }
      }
    ]
  },
  {
    id: 'volume',
    name: 'Volume Indicators',
    description: 'Indicators that analyze trading volume patterns',
    expanded: false,
    indicators: [
      {
        id: 'volume',
        name: 'Volume',
        description: 'Trading volume bars',
        category: 'volume',
        chartType: 'bar',
        color: '#3b82f6',
        enabled: true
      },
      {
        id: 'obv',
        name: 'OBV',
        description: 'On-Balance Volume - Cumulative volume indicator',
        category: 'volume',
        chartType: 'line',
        color: '#f59e0b',
        enabled: false
      }
    ]
  },
  {
    id: 'volatility',
    name: 'Volatility Indicators',
    description: 'Indicators that measure price volatility and market uncertainty',
    expanded: false,
    indicators: [
      {
        id: 'bollinger_bands',
        name: 'Bollinger Bands',
        description: 'Price envelope based on standard deviation',
        category: 'volatility',
        chartType: 'area',
        color: '#8b5cf6',
        enabled: false,
        parameters: { period: 20, std_dev: 2 }
      }
    ]
  },
  {
    id: 'support_resistance',
    name: 'Support & Resistance',
    description: 'Key price levels and market structure indicators',
    expanded: false,
    indicators: [
      {
        id: 'support_resistance',
        name: 'S&R Levels',
        description: 'Dynamic support and resistance levels',
        category: 'support_resistance',
        chartType: 'line',
        color: '#6b7280',
        enabled: false
      }
    ]
  }
]

interface TechnicalIndicatorsSelectorProps {
  selectedIndicators: string[]
  onIndicatorsChange: (indicatorIds: string[]) => void
  onCategoryToggle?: (categoryId: string) => void
  maxSelection?: number
  showLimit?: boolean
}

const TechnicalIndicatorsSelector: React.FC<TechnicalIndicatorsSelectorProps> = ({
  selectedIndicators,
  onIndicatorsChange,
  onCategoryToggle,
  maxSelection = 8,
  showLimit = true
}) => {
  const [categories, setCategories] = useState<IndicatorCategory[]>(defaultIndicators)
  const [searchTerm, setSearchTerm] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  // Filter indicators based on search term
  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) return categories

    return categories.map(category => ({
      ...category,
      indicators: category.indicators.filter(indicator =>
        indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        indicator.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    })).filter(category => category.indicators.length > 0)
  }, [categories, searchTerm])

  const toggleCategory = (categoryId: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId 
        ? { ...cat, expanded: !cat.expanded }
        : cat
    ))
    onCategoryToggle?.(categoryId)
  }

  const toggleIndicator = (indicatorId: string) => {
    const isSelected = selectedIndicators.includes(indicatorId)
    if (isSelected) {
      onIndicatorsChange(selectedIndicators.filter(id => id !== indicatorId))
    } else {
      // Check if we're at the limit
      if (selectedIndicators.length >= maxSelection) {
        alert(`You can select a maximum of ${maxSelection} indicators for analysis. Please deselect one first.`)
        return
      }
      onIndicatorsChange([...selectedIndicators, indicatorId])
    }
  }

  const enabledCount = selectedIndicators.length
  const totalCount = categories.reduce((sum, cat) => sum + cat.indicators.length, 0)

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200">
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-3">
          <Settings className="w-5 h-5 text-gray-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Technical Indicators</h3>
            <p className="text-sm text-gray-600">
              {enabledCount} of {showLimit ? maxSelection : totalCount} indicators enabled
              {showLimit && ` (max ${maxSelection})`}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">{isExpanded ? 'Collapse' : 'Expand'}</span>
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search indicators..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Categories */}
          <div className="space-y-3">
            {filteredCategories.map(category => (
              <div key={category.id} className="border border-gray-200 rounded-lg">
                {/* Category Header */}
                <div 
                  className="flex items-center justify-between p-3 bg-gray-50 cursor-pointer hover:bg-gray-100"
                  onClick={() => toggleCategory(category.id)}
                >
                  <div>
                    <h4 className="font-medium text-gray-900">{category.name}</h4>
                    <p className="text-sm text-gray-600">{category.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {category.indicators.filter(ind => selectedIndicators.includes(ind.id)).length} / {category.indicators.length}
                    </span>
                    {category.expanded ? (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Category Indicators */}
                {category.expanded && (
                  <div className="p-3 space-y-2">
                    {category.indicators.map(indicator => {
                      const isSelected = selectedIndicators.includes(indicator.id)
                      return (
                        <div
                          key={indicator.id}
                          className={`flex items-center justify-between p-2 rounded-md transition-colors ${
                            isSelected 
                              ? 'bg-blue-50 border-l-4 border-blue-500' 
                              : selectedIndicators.length >= maxSelection && !isSelected
                                ? 'opacity-50 cursor-not-allowed'
                                : 'hover:bg-gray-50 cursor-pointer'
                          }`}
                          onClick={() => toggleIndicator(indicator.id)}
                        >
                          <div className="flex items-center space-x-3">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: indicator.color }}
                            />
                            <div>
                              <div className="font-medium text-gray-900">{indicator.name}</div>
                              <div className="text-sm text-gray-600">{indicator.description}</div>
                              {indicator.parameters && (
                                <div className="text-xs text-gray-500 mt-1">
                                  {Object.entries(indicator.parameters).map(([key, value]) => 
                                    `${key}: ${value}`
                                  ).join(', ')}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500 capitalize">{indicator.chartType}</span>
                            {isSelected ? (
                              <Eye className="w-4 h-4 text-blue-600" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="flex justify-between pt-4 border-t border-gray-200">
            <button
              onClick={() => onIndicatorsChange([])}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
            >
              Clear All
            </button>
            <button
              onClick={() => {
                const allIds = categories.flatMap(cat => cat.indicators.map(ind => ind.id))
                onIndicatorsChange(allIds)
              }}
              className="px-3 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
            >
              Enable All
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TechnicalIndicatorsSelector
export { defaultIndicators }
