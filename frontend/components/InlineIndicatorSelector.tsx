'use client'

import React, { useState, useMemo } from 'react'
import { 
  Plus, 
  X, 
  Search,
  Filter,
  Star,
  TrendingUp,
  Activity,
  BarChart3,
  Volume2,
  Layers,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react'

interface IndicatorOption {
  id: string
  name: string
  description: string
  category: string
  color: string
  popularity: 'high' | 'medium' | 'low'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}

interface InlineIndicatorSelectorProps {
  chartType: 'price' | 'momentum' | 'volume' | 'volatility'
  selectedIndicators: string[]
  availableIndicators: IndicatorOption[]
  onIndicatorsChange: (indicators: string[]) => void
  className?: string
}

const CHART_TYPE_CONFIG = {
  price: {
    title: 'Technical Indicators',
    description: 'Select any technical indicators for comprehensive analysis',
    icon: <TrendingUp className="w-4 h-4" />,
    color: 'blue',
    suggestedIndicators: [
      // All available indicators - user can select any combination
      'sma_20', 'sma_50', 'sma_200', 'ema_12', 'ema_26', 'ema_50', 
      'rsi', 'macd', 'stochastic', 'williams_r', 'cci', 'mfi', 'adx',
      'bollinger_bands', 'volume', 'obv'
    ]
  },
  momentum: {
    title: 'Momentum Indicators',
    description: 'Add oscillators and momentum-based technical indicators',
    icon: <Activity className="w-4 h-4" />,
    color: 'purple', 
    suggestedIndicators: ['rsi', 'macd', 'stochastic', 'williams_r', 'cci', 'mfi', 'adx']
  },
  volume: {
    title: 'Volume Indicators',
    description: 'Add volume-based and money flow indicators',
    icon: <Volume2 className="w-4 h-4" />,
    color: 'emerald',
    suggestedIndicators: ['volume', 'obv', 'mfi']
  },
  volatility: {
    title: 'Volatility Indicators', 
    description: 'Add volatility and range-based indicators',
    icon: <Layers className="w-4 h-4" />,
    color: 'emerald',
    suggestedIndicators: ['bollinger_bands', 'adx']
  }
}

const InlineIndicatorSelector: React.FC<InlineIndicatorSelectorProps> = ({
  chartType,
  selectedIndicators,
  availableIndicators,
  onIndicatorsChange,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuggested, setShowSuggested] = useState(true)

  const config = CHART_TYPE_CONFIG[chartType] || CHART_TYPE_CONFIG.price // Fallback to price config

  // Filter indicators relevant to this chart type
  const relevantIndicators = useMemo(() => {
    const categoryMap = {
      price: ['trend', 'volatility'],
      momentum: ['momentum'],
      volume: ['volume'],
      volatility: ['volatility']
    }
    
    const relevantCategories = categoryMap[chartType] || ['trend']
    
    return availableIndicators.filter(indicator => {
      const matchesCategory = relevantCategories.some(cat => 
        indicator.category.toLowerCase().includes(cat) ||
        indicator.id.includes('sma') || indicator.id.includes('ema') || // Always include MAs for price
        (chartType === 'price' && ['volume', 'bollinger_bands'].includes(indicator.id))
      )
      
      const matchesSearch = !searchTerm || 
        indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        indicator.description.toLowerCase().includes(searchTerm.toLowerCase())
      
      return matchesCategory && matchesSearch
    })
  }, [availableIndicators, chartType, searchTerm])

  const suggestedIndicators = useMemo(() => {
    if (!config || !config.suggestedIndicators) {
      return []
    }
    return relevantIndicators.filter(indicator => 
      config.suggestedIndicators.includes(indicator.id)
    )
  }, [relevantIndicators, config])

  const toggleIndicator = (indicatorId: string) => {
    if (selectedIndicators.includes(indicatorId)) {
      onIndicatorsChange(selectedIndicators.filter(id => id !== indicatorId))
    } else {
      onIndicatorsChange([...selectedIndicators, indicatorId])
    }
  }

  const addSuggestedIndicators = () => {
    if (!config || !config.suggestedIndicators) return
    
    const newIndicators = [...selectedIndicators]
    config.suggestedIndicators.forEach(id => {
      if (!newIndicators.includes(id)) {
        newIndicators.push(id)
      }
    })
    onIndicatorsChange(newIndicators)
  }

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'border-blue-200 bg-blue-50 text-blue-700',
      purple: 'border-purple-200 bg-purple-50 text-purple-700',
      emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      orange: 'border-orange-200 bg-orange-50 text-orange-700'
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800'
      case 'intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPopularityStars = (popularity: string) => {
    const stars = popularity === 'high' ? 3 : popularity === 'medium' ? 2 : 1
    return Array.from({ length: 3 }, (_, i) => (
      <Star 
        key={i} 
        className={`w-3 h-3 ${i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ))
  }

  if (selectedIndicators.length === 0 && !isExpanded) {
    return (
      <div className={`border-2 border-dashed border-gray-200 rounded-lg p-4 ${className}`}>
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-lg mb-2 ${getColorClasses(config?.color || 'blue')}`}>
            {config?.icon || <BarChart3 className="w-4 h-4" />}
          </div>
          <h4 className="text-sm font-medium text-gray-900 mb-1">{config?.title || 'Technical Indicators'}</h4>
          <p className="text-xs text-gray-600 mb-3">{config?.description || 'Add technical indicators to this chart'}</p>
          
          {suggestedIndicators.length > 0 && (
            <div className="space-y-2">
              <button
                onClick={addSuggestedIndicators}
                className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs hover:bg-blue-200 transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Add Suggested</span>
              </button>
              <div className="text-xs text-gray-500">
                {suggestedIndicators.slice(0, 2).map(ind => ind.name).join(', ')}
                {suggestedIndicators.length > 2 && ` +${suggestedIndicators.length - 2} more`}
              </div>
            </div>
          )}
          
          <button
            onClick={() => setIsExpanded(true)}
            className="mt-2 inline-flex items-center space-x-1 px-3 py-1 border border-gray-300 rounded-md text-xs hover:bg-gray-50 transition-colors"
          >
            <Search className="w-3 h-3" />
            <span>Browse All</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`border border-gray-200 rounded-lg bg-white ${className}`}>
      {/* Header */}
        <div className={`px-4 py-3 border-b border-gray-200 ${getColorClasses(config?.color || 'blue')}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {config?.icon || <BarChart3 className="w-4 h-4" />}
              <span className="font-medium text-sm">{config?.title || 'Technical Indicators'}</span>
              <span className="text-xs opacity-75">({selectedIndicators.length})</span>
            </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-black hover:bg-opacity-10 rounded"
              title="Browse Indicators"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Selected Indicators Pills */}
      {selectedIndicators.length > 0 && (
        <div className="p-3 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            {selectedIndicators.map(indicatorId => {
              const indicator = availableIndicators.find(ind => ind.id === indicatorId)
              if (!indicator) return null
              
              return (
                <div
                  key={indicatorId}
                  className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-full text-xs"
                >
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: indicator.color }}
                  />
                  <span>{indicator.name}</span>
                  <button
                    onClick={() => toggleIndicator(indicatorId)}
                    className="text-gray-500 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )
            })}
            
            <button
              onClick={() => setIsExpanded(true)}
              className="inline-flex items-center space-x-1 px-2 py-1 border border-dashed border-gray-300 rounded-full text-xs text-gray-600 hover:border-gray-400 hover:text-gray-800"
            >
              <Plus className="w-3 h-3" />
              <span>Add</span>
            </button>
          </div>
        </div>
      )}

      {/* Expanded Indicator Browser */}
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
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>

          {/* Filter Toggles */}
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showSuggested}
                onChange={(e) => setShowSuggested(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Show suggested first</span>
            </label>
          </div>

          {/* Suggested Indicators */}
          {showSuggested && suggestedIndicators.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center space-x-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span>Suggested for {config?.title || 'this chart'}</span>
              </h5>
              <div className="grid grid-cols-1 gap-2">
                {suggestedIndicators.map(indicator => {
                  const isSelected = selectedIndicators.includes(indicator.id)
                  return (
                    <div
                      key={indicator.id}
                      className={`border rounded-lg p-3 cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleIndicator(indicator.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: indicator.color }}
                            />
                            <span className="font-medium text-sm">{indicator.name}</span>
                            <div className="flex space-x-1">
                              {getPopularityStars(indicator.popularity)}
                            </div>
                          </div>
                          <p className="text-xs text-gray-600">{indicator.description}</p>
                        </div>
                        <div className="ml-3 flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(indicator.difficulty)}`}>
                            {indicator.difficulty}
                          </span>
                          {isSelected ? (
                            <Eye className="w-4 h-4 text-blue-600" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* All Available Indicators */}
          {(!showSuggested || suggestedIndicators.length === 0) && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-2">
                All Available Indicators ({relevantIndicators.length})
              </h5>
              <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                {relevantIndicators.map(indicator => {
                  const isSelected = selectedIndicators.includes(indicator.id)
                  return (
                    <div
                      key={indicator.id}
                      className={`border rounded-lg p-3 cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleIndicator(indicator.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: indicator.color }}
                            />
                            <span className="font-medium text-sm">{indicator.name}</span>
                            <div className="flex space-x-1">
                              {getPopularityStars(indicator.popularity)}
                            </div>
                          </div>
                          <p className="text-xs text-gray-600">{indicator.description}</p>
                        </div>
                        <div className="ml-3 flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(indicator.difficulty)}`}>
                            {indicator.difficulty}
                          </span>
                          {isSelected ? (
                            <Eye className="w-4 h-4 text-blue-600" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex justify-between items-center pt-2 border-t border-gray-200">
            <button
              onClick={() => setIsExpanded(false)}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Close
            </button>
            <div className="flex space-x-2">
              <button
                onClick={() => onIndicatorsChange([])}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded"
              >
                Clear All
              </button>
              {suggestedIndicators.length > 0 && (
                <button
                  onClick={addSuggestedIndicators}
                  className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                >
                  Add Suggested
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default InlineIndicatorSelector
