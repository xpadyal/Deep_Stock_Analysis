'use client'

import React, { useState, useMemo } from 'react'
import { 
  LayoutGrid, 
  Maximize2, 
  Minimize2, 
  Settings, 
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  BarChart3,
  TrendingUp,
  Activity,
  Volume2,
  Layers,
  Monitor,
  Tablet,
  Smartphone
} from 'lucide-react'
import DynamicTechnicalChart from './DynamicTechnicalChart'
import EnhancedPriceChart from './EnhancedPriceChart'
import InlineIndicatorSelector from './InlineIndicatorSelector'
import { ChartDataPoint } from '../types/api'
import { IndicatorConfig } from './TechnicalIndicatorsSelector'

interface ChartGroup {
  id: string
  name: string
  description: string
  indicators: string[]
  icon: React.ReactNode
  color: string
  isVisible: boolean
  isExpanded: boolean
  priority: number
}

interface ChartLayoutManagerProps {
  data: ChartDataPoint[]
  symbol: string
  period: string
  selectedIndicators: string[]
  indicators: IndicatorConfig[]
  onIndicatorsChange: (indicatorIds: string[]) => void
  className?: string
}

const ChartLayoutManager: React.FC<ChartLayoutManagerProps> = ({
  data,
  symbol,
  period,
  selectedIndicators,
  indicators,
  onIndicatorsChange,
  className = ''
}) => {
  const [layoutMode, setLayoutMode] = useState<'stacked' | 'grid' | 'tabs' | 'overlay'>('stacked')
  const [chartGroups, setChartGroups] = useState<ChartGroup[]>([])
  const [activeTabGroup, setActiveTabGroup] = useState<string>('')
  const [viewportSize, setViewportSize] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [showSettings, setShowSettings] = useState(false)

  // Organize indicators into logical chart groups
  const organizedGroups = useMemo((): ChartGroup[] => {
    const groups: ChartGroup[] = [
      {
        id: 'price',
        name: 'Price & Trends',
        description: 'Price action with trend indicators and moving averages',
        indicators: selectedIndicators.filter(id => 
          ['sma_20', 'sma_50', 'sma_200', 'ema_12', 'ema_26', 'ema_50', 'bollinger_bands'].includes(id)
        ),
        icon: <TrendingUp className="w-4 h-4" />,
        color: 'blue',
        isVisible: true,
        isExpanded: true,
        priority: 1
      },
      {
        id: 'momentum',
        name: 'Momentum Oscillators',
        description: 'RSI, Stochastic, MACD, and other momentum indicators',
        indicators: selectedIndicators.filter(id => 
          ['rsi', 'macd', 'stochastic', 'williams_r', 'cci', 'mfi', 'adx'].includes(id)
        ),
        icon: <Activity className="w-4 h-4" />,
        color: 'purple',
        isVisible: true,
        isExpanded: true,
        priority: 2
      },
      {
        id: 'volume',
        name: 'Volume Analysis',
        description: 'Advanced volume indicators and money flow',
        indicators: selectedIndicators.filter(id => 
          ['obv'].includes(id) // Only OBV, regular volume is shown in price chart
        ),
        icon: <Volume2 className="w-4 h-4" />,
        color: 'emerald',
        isVisible: true,
        isExpanded: true,
        priority: 4
      }
    ]

    // Filter out empty groups and sort by priority
    return groups
      .filter(group => group.indicators.length > 0)
      .sort((a, b) => a.priority - b.priority)
  }, [selectedIndicators])

  const toggleGroupVisibility = (groupId: string) => {
    setChartGroups(prev => prev.map(group =>
      group.id === groupId ? { ...group, isVisible: !group.isVisible } : group
    ))
  }

  const toggleGroupExpansion = (groupId: string) => {
    setChartGroups(prev => prev.map(group =>
      group.id === groupId ? { ...group, isExpanded: !group.isExpanded } : group
    ))
  }

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-50 border-blue-200 text-blue-800',
      purple: 'bg-purple-50 border-purple-200 text-purple-800',
      indigo: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      emerald: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      orange: 'bg-orange-50 border-orange-200 text-orange-800',
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  const renderLayoutControls = () => (
    <div className="flex items-center space-x-4 mb-4">
      {/* Layout Mode Selector */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-700">Layout:</span>
        <div className="flex border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => setLayoutMode('stacked')}
            className={`px-3 py-1 text-sm ${
              layoutMode === 'stacked' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Stacked Layout"
          >
            <Layers className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayoutMode('grid')}
            className={`px-3 py-1 text-sm ${
              layoutMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Grid Layout"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayoutMode('tabs')}
            className={`px-3 py-1 text-sm ${
              layoutMode === 'tabs' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Tabbed Layout"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayoutMode('overlay')}
            className={`px-3 py-1 text-sm ${
              layoutMode === 'overlay' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Overlay Layout"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Viewport Size Selector */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-700">View:</span>
        <div className="flex border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => setViewportSize('desktop')}
            className={`px-3 py-1 text-sm ${
              viewportSize === 'desktop' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewportSize('tablet')}
            className={`px-3 py-1 text-sm ${
              viewportSize === 'tablet' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewportSize('mobile')}
            className={`px-3 py-1 text-sm ${
              viewportSize === 'mobile' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart Settings */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
      >
        <Settings className="w-4 h-4" />
        <span className="text-sm">Settings</span>
      </button>
    </div>
  )

  const renderChartGroup = (group: ChartGroup, index: number) => {
    if (!group.isVisible || group.indicators.length === 0) return null

    const groupColorClasses = getColorClasses(group.color)

    return (
      <div key={group.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Group Header */}
        <div className={`px-4 py-3 border-b border-gray-200 ${groupColorClasses}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                {group.icon}
                <h3 className="font-semibold">{group.name}</h3>
              </div>
              <span className="text-xs opacity-75">({group.indicators.length} indicators)</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => toggleGroupVisibility(group.id)}
                className="p-1 hover:bg-black hover:bg-opacity-10 rounded"
                title={group.isVisible ? 'Hide Group' : 'Show Group'}
              >
                {group.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => toggleGroupExpansion(group.id)}
                className="p-1 hover:bg-black hover:bg-opacity-10 rounded"
                title={group.isExpanded ? 'Collapse' : 'Expand'}
              >
                {group.isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <p className="text-xs opacity-75 mt-1">{group.description}</p>
        </div>

        {/* Chart Content */}
        {group.isExpanded && (
          <div className="space-y-4">
            {/* Inline Indicator Selector */}
            <div className="px-4 pt-4">
              <InlineIndicatorSelector
                chartType={group.id as 'price' | 'momentum' | 'volume' | 'volatility'}
                selectedIndicators={group.indicators}
                availableIndicators={indicators.map(ind => ({
                  id: ind.id,
                  name: ind.name || ind.id,
                  description: ind.description || '',
                  category: ind.category || 'trend',
                  color: ind.color || '#3b82f6',
                  popularity: 'medium' as const,
                  difficulty: 'intermediate' as const
                }))}
                onIndicatorsChange={(newIndicators) => {
                  // Update only the indicators for this group
                  const otherGroupIndicators = selectedIndicators.filter(id => 
                    !group.indicators.includes(id)
                  )
                  onIndicatorsChange([...otherGroupIndicators, ...newIndicators])
                }}
              />
            </div>

            {/* Chart Display */}
            {group.indicators.length > 0 && (
              <div className="px-4 pb-4">
                {group.id === 'price' ? (
                  <EnhancedPriceChart
                    data={data}
                    symbol={symbol}
                    period={period}
                    selectedIndicators={group.indicators}
                  />
                ) : (
                  <DynamicTechnicalChart
                    data={data}
                    symbol={symbol}
                    period={period}
                    selectedIndicators={group.indicators}
                    indicators={indicators}
                    chartType="combined"
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const renderStackedLayout = () => (
    <div className="space-y-4">
      {organizedGroups.map((group, index) => renderChartGroup(group, index))}
    </div>
  )

  const renderGridLayout = () => {
    const getGridCols = () => {
      switch (viewportSize) {
        case 'mobile': return 'grid-cols-1'
        case 'tablet': return 'grid-cols-1 md:grid-cols-2'
        case 'desktop': return 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-2'
        default: return 'grid-cols-1 lg:grid-cols-2'
      }
    }

    return (
      <div className={`grid ${getGridCols()} gap-4`}>
        {organizedGroups.map((group, index) => renderChartGroup(group, index))}
      </div>
    )
  }

  const renderTabbedLayout = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Tab Headers */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-4" aria-label="Tabs">
          {organizedGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => setActiveTabGroup(activeTabGroup === group.id ? '' : group.id)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                activeTabGroup === group.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {group.icon}
              <span>{group.name}</span>
              <span className="text-xs text-gray-400">({group.indicators.length})</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {activeTabGroup ? (
          (() => {
            const activeGroup = organizedGroups.find(g => g.id === activeTabGroup)
            return activeGroup ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{activeGroup.name}</h3>
                  <p className="text-sm text-gray-600">{activeGroup.description}</p>
                </div>
                
                {/* Inline Indicator Selector */}
                <InlineIndicatorSelector
                  chartType={activeGroup.id as 'price' | 'momentum' | 'volume' | 'volatility'}
                  selectedIndicators={activeGroup.indicators}
                  availableIndicators={indicators.map(ind => ({
                    id: ind.id,
                    name: ind.name || ind.id,
                    description: ind.description || '',
                    category: ind.category || 'trend',
                    color: ind.color || '#3b82f6',
                    popularity: 'medium' as const,
                    difficulty: 'intermediate' as const
                  }))}
                  onIndicatorsChange={(newIndicators) => {
                    const otherGroupIndicators = selectedIndicators.filter(id => 
                      !activeGroup.indicators.includes(id)
                    )
                    onIndicatorsChange([...otherGroupIndicators, ...newIndicators])
                  }}
                />

                {/* Chart Display */}
                {activeGroup.indicators.length > 0 && (
                  <div>
                    {activeGroup.id === 'price' ? (
                      <EnhancedPriceChart
                        data={data}
                        symbol={symbol}
                        period={period}
                        selectedIndicators={activeGroup.indicators}
                      />
                    ) : (
                      <DynamicTechnicalChart
                        data={data}
                        symbol={symbol}
                        period={period}
                        selectedIndicators={activeGroup.indicators}
                        indicators={indicators}
                        chartType="combined"
                      />
                    )}
                  </div>
                )}
              </div>
            ) : null
          })()
        ) : (
          <div className="text-center py-12 text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Select a chart group above to view indicators</p>
          </div>
        )}
      </div>
    </div>
  )

  const renderOverlayLayout = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Combined Analysis</h3>
        <p className="text-sm text-gray-600">All selected indicators in overlay mode</p>
      </div>
      <DynamicTechnicalChart
        data={data}
        symbol={symbol}
        period={period}
        selectedIndicators={selectedIndicators}
        indicators={indicators}
        chartType="combined"
      />
    </div>
  )

  if (selectedIndicators.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center ${className}`}>
        <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Indicators Selected</h3>
        <p className="text-gray-600">
          Select technical indicators from the panel above to view interactive charts
        </p>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Layout Controls */}
      {renderLayoutControls()}

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-900 mb-4">Chart Settings</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Chart Height</label>
              <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                <option>Small (300px)</option>
                <option>Medium (400px)</option>
                <option>Large (500px)</option>
                <option>Extra Large (600px)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Animation</label>
              <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                <option>Smooth</option>
                <option>Fast</option>
                <option>None</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Theme</label>
              <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                <option>Light</option>
                <option>Dark</option>
                <option>Auto</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Chart Layout */}
      {layoutMode === 'stacked' && renderStackedLayout()}
      {layoutMode === 'grid' && renderGridLayout()}
      {layoutMode === 'tabs' && renderTabbedLayout()}
      {layoutMode === 'overlay' && renderOverlayLayout()}
    </div>
  )
}

export default ChartLayoutManager
