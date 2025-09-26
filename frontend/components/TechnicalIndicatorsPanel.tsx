'use client'

import React, { useState, useMemo } from 'react'
import { 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Eye, 
  EyeOff, 
  Settings, 
  TrendingUp,
  Activity,
  BarChart3,
  Zap,
  Star,
  Plus,
  X,
  Filter,
  Grid3X3,
  List,
  Bookmark
} from 'lucide-react'

// Define preset configurations for different trading strategies
const INDICATOR_PRESETS = [
  {
    id: 'beginner',
    name: 'Beginner Trader',
    description: 'Essential indicators for new traders',
    icon: <Star className="w-4 h-4" />,
    color: 'bg-green-500',
    indicators: ['sma_20', 'sma_50', 'rsi', 'volume']
  },
  {
    id: 'day_trader',
    name: 'Day Trader',
    description: 'Fast-moving indicators for intraday trading',
    icon: <Zap className="w-4 h-4" />,
    color: 'bg-orange-500',
    indicators: ['ema_12', 'ema_26', 'macd', 'rsi', 'volume', 'stochastic']
  },
  {
    id: 'swing_trader',
    name: 'Swing Trader',
    description: 'Medium-term trend indicators',
    icon: <TrendingUp className="w-4 h-4" />,
    color: 'bg-blue-500',
    indicators: ['sma_20', 'sma_50', 'sma_200', 'rsi', 'macd', 'bollinger_bands']
  },
  {
    id: 'momentum',
    name: 'Momentum Focus',
    description: 'Momentum and oscillator indicators',
    icon: <Activity className="w-4 h-4" />,
    color: 'bg-purple-500',
    indicators: ['rsi', 'macd', 'stochastic', 'williams_r', 'cci', 'mfi']
  },
  {
    id: 'volume_analysis',
    name: 'Volume Analysis',
    description: 'Advanced volume and money flow indicators',
    icon: <BarChart3 className="w-4 h-4" />,
    color: 'bg-indigo-500',
    indicators: ['volume', 'obv', 'mfi'] // volume is integrated into price chart
  }
]

// Enhanced indicator definitions with better categorization
const TECHNICAL_INDICATORS = {
  trend: {
    name: 'Trend Following',
    color: 'blue',
    description: 'Identify market direction and trend strength',
    indicators: [
      {
        id: 'sma_20',
        name: 'SMA 20',
        description: 'Simple Moving Average (20 periods)',
        popularity: 'high',
        difficulty: 'beginner',
        color: '#f59e0b'
      },
      {
        id: 'sma_50',
        name: 'SMA 50',
        description: 'Simple Moving Average (50 periods)',
        popularity: 'high',
        difficulty: 'beginner',
        color: '#10b981'
      },
      {
        id: 'sma_200',
        name: 'SMA 200',
        description: 'Simple Moving Average (200 periods)',
        popularity: 'medium',
        difficulty: 'beginner',
        color: '#ef4444'
      },
      {
        id: 'ema_12',
        name: 'EMA 12',
        description: 'Exponential Moving Average (12 periods)',
        popularity: 'medium',
        difficulty: 'intermediate',
        color: '#3b82f6'
      },
      {
        id: 'ema_26',
        name: 'EMA 26',
        description: 'Exponential Moving Average (26 periods)',
        popularity: 'medium',
        difficulty: 'intermediate',
        color: '#8b5cf6'
      },
      {
        id: 'ema_50',
        name: 'EMA 50',
        description: 'Exponential Moving Average (50 periods)',
        popularity: 'medium',
        difficulty: 'intermediate',
        color: '#06b6d4'
      },
      {
        id: 'adx',
        name: 'ADX',
        description: 'Average Directional Index - Trend strength',
        popularity: 'low',
        difficulty: 'advanced',
        color: '#f97316'
      },
      {
        id: 'volume',
        name: 'Volume',
        description: 'Trading volume (integrated with price chart)',
        popularity: 'high',
        difficulty: 'beginner',
        color: '#3b82f6'
      }
    ]
  },
  momentum: {
    name: 'Momentum & Oscillators',
    color: 'purple',
    description: 'Measure price momentum and overbought/oversold conditions',
    indicators: [
      {
        id: 'rsi',
        name: 'RSI',
        description: 'Relative Strength Index (14 periods)',
        popularity: 'high',
        difficulty: 'beginner',
        color: '#8b5cf6'
      },
      {
        id: 'macd',
        name: 'MACD',
        description: 'Moving Average Convergence Divergence',
        popularity: 'high',
        difficulty: 'intermediate',
        color: '#2563eb'
      },
      {
        id: 'stochastic',
        name: 'Stochastic',
        description: 'Stochastic Oscillator (%K and %D)',
        popularity: 'medium',
        difficulty: 'intermediate',
        color: '#dc2626'
      },
      {
        id: 'williams_r',
        name: 'Williams %R',
        description: 'Williams Percent Range',
        popularity: 'low',
        difficulty: 'intermediate',
        color: '#059669'
      },
      {
        id: 'cci',
        name: 'CCI',
        description: 'Commodity Channel Index',
        popularity: 'low',
        difficulty: 'advanced',
        color: '#7c3aed'
      },
      {
        id: 'mfi',
        name: 'MFI',
        description: 'Money Flow Index',
        popularity: 'low',
        difficulty: 'advanced',
        color: '#be185d'
      }
    ]
  },
  volume: {
    name: 'Advanced Volume Analysis',
    color: 'indigo',
    description: 'Advanced volume indicators and money flow analysis',
    indicators: [
      {
        id: 'obv',
        name: 'OBV',
        description: 'On-Balance Volume - Cumulative volume indicator',
        popularity: 'medium',
        difficulty: 'intermediate',
        color: '#f59e0b'
      }
    ]
  },
  volatility: {
    name: 'Volatility',
    color: 'emerald',
    description: 'Measure price volatility and market uncertainty',
    indicators: [
      {
        id: 'bollinger_bands',
        name: 'Bollinger Bands',
        description: 'Price envelope based on standard deviation',
        popularity: 'high',
        difficulty: 'intermediate',
        color: '#8b5cf6'
      }
    ]
  }
}

interface TechnicalIndicatorsPanelProps {
  selectedIndicators: string[]
  onIndicatorsChange: (indicatorIds: string[]) => void
  className?: string
}

const TechnicalIndicatorsPanel: React.FC<TechnicalIndicatorsPanelProps> = ({
  selectedIndicators,
  onIndicatorsChange,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'categories' | 'search'>('presets')
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all')
  const [popularityFilter, setPopularityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [isExpanded, setIsExpanded] = useState(true)

  // Get all indicators as flat array for search
  const allIndicators = useMemo(() => {
    return Object.values(TECHNICAL_INDICATORS).flatMap(category => 
      category.indicators.map(ind => ({ ...ind, category: category.name }))
    )
  }, [])

  // Filter indicators based on search and filters
  const filteredIndicators = useMemo(() => {
    let filtered = allIndicators

    if (searchTerm) {
      filtered = filtered.filter(ind => 
        ind.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ind.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(ind => ind.difficulty === difficultyFilter)
    }

    if (popularityFilter !== 'all') {
      filtered = filtered.filter(ind => ind.popularity === popularityFilter)
    }

    return filtered
  }, [allIndicators, searchTerm, difficultyFilter, popularityFilter])

  const applyPreset = (presetId: string) => {
    const preset = INDICATOR_PRESETS.find(p => p.id === presetId)
    if (preset) {
      onIndicatorsChange(preset.indicators)
    }
  }

  const toggleIndicator = (indicatorId: string) => {
    if (selectedIndicators.includes(indicatorId)) {
      onIndicatorsChange(selectedIndicators.filter(id => id !== indicatorId))
    } else {
      onIndicatorsChange([...selectedIndicators, indicatorId])
    }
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

  if (!isExpanded) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
        <div 
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
          onClick={() => setIsExpanded(true)}
        >
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-gray-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Technical Indicators</h3>
              <p className="text-sm text-gray-600">{selectedIndicators.length} indicators selected</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-gray-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Technical Indicators</h3>
              <p className="text-sm text-gray-600">{selectedIndicators.length} of {allIndicators.length} indicators selected</p>
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(false)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronDown className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('presets')}
            className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'presets'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Presets</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'categories'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            <span>Categories</span>
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'search'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'presets' && (
          <div className="space-y-4">
            <div className="text-sm text-gray-600 mb-4">
              Quick start with pre-configured indicator sets for different trading styles
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INDICATOR_PRESETS.map(preset => (
                <div
                  key={preset.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors cursor-pointer"
                  onClick={() => applyPreset(preset.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`${preset.color} text-white rounded-lg p-2`}>
                      {preset.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900">{preset.name}</h4>
                      <p className="text-sm text-gray-600 mb-2">{preset.description}</p>
                      <div className="text-xs text-gray-500">
                        {preset.indicators.length} indicators
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="space-y-6">
            {Object.entries(TECHNICAL_INDICATORS).map(([categoryKey, category]) => (
              <div key={categoryKey} className="space-y-3">
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium text-gray-900">{category.name}</h4>
                  <span className="text-sm text-gray-500">({category.indicators.length})</span>
                </div>
                <p className="text-sm text-gray-600">{category.description}</p>
                
                <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-3`}>
                  {category.indicators.map(indicator => {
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
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: indicator.color }}
                              />
                              <h5 className="font-medium text-gray-900">{indicator.name}</h5>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">{indicator.description}</p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex space-x-1">
                                {getPopularityStars(indicator.popularity)}
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(indicator.difficulty)}`}>
                                {indicator.difficulty}
                              </span>
                            </div>
                          </div>
                          <div className="ml-2">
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
            ))}
          </div>
        )}

        {activeTab === 'search' && (
          <div className="space-y-4">
            {/* Search Bar */}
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

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as any)}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="all">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              
              <select
                value={popularityFilter}
                onChange={(e) => setPopularityFilter(e.target.value as any)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="all">All Popularity</option>
                <option value="high">Most Popular</option>
                <option value="medium">Moderate</option>
                <option value="low">Advanced</option>
              </select>
              
              <div className="flex items-center space-x-1 border border-gray-300 rounded overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search Results */}
            <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-3`}>
              {filteredIndicators.map(indicator => {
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
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: indicator.color }}
                          />
                          <h5 className="font-medium text-gray-900">{indicator.name}</h5>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">{indicator.description}</p>
                        <div className="text-xs text-gray-500 mb-2">{indicator.category}</div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex space-x-1">
                            {getPopularityStars(indicator.popularity)}
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(indicator.difficulty)}`}>
                            {indicator.difficulty}
                          </span>
                        </div>
                      </div>
                      <div className="ml-2">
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

            {filteredIndicators.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No indicators found matching your criteria</p>
              </div>
            )}
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex justify-between pt-4 border-t border-gray-200 mt-6">
          <button
            onClick={() => onIndicatorsChange([])}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
          >
            Clear All
          </button>
          <div className="flex space-x-2">
            <button
              onClick={() => applyPreset('beginner')}
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
            >
              Beginner Setup
            </button>
            <button
              onClick={() => {
                const allIds = allIndicators.map(ind => ind.id)
                onIndicatorsChange(allIds)
              }}
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
            >
              Select All
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TechnicalIndicatorsPanel
export { INDICATOR_PRESETS, TECHNICAL_INDICATORS }
