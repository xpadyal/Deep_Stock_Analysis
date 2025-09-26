'use client'

import React, { useState, useEffect } from 'react'
import { 
  TechnicalAnalysisRequest, 
  TechnicalAnalysisResponse,
  StockInfo,
  ChartData
} from '../types/api'
import StockSelector from './StockSelector'
import UnifiedTechnicalChart from './UnifiedTechnicalChart'
import { TECHNICAL_INDICATORS } from './TechnicalIndicatorsPanel'
import EnhancedAIAnalysis from './EnhancedAIAnalysis'
import ComprehensiveTechnicalAnalysis from './ComprehensiveTechnicalAnalysis'
import EnhancedAITechnicalAnalysis from './EnhancedAITechnicalAnalysis'
import TechnicalChatWidget from './TechnicalChatWidget'
import { BarChart3, TrendingUp, Activity, Settings, RefreshCw } from 'lucide-react'

interface EnhancedTechnicalAnalysisProps {
  onAnalysisComplete?: (analysis: TechnicalAnalysisResponse) => void
}

const EnhancedTechnicalAnalysis: React.FC<EnhancedTechnicalAnalysisProps> = ({ onAnalysisComplete }) => {
  const [selectedStock, setSelectedStock] = useState<StockInfo | null>(null)
  const [period, setPeriod] = useState('1y')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<TechnicalAnalysisResponse | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Enhanced state for indicator selection
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(['sma_20', 'sma_50', 'rsi', 'macd', 'volume'])
  const [indicatorConfigs] = useState(() => 
    Object.values(TECHNICAL_INDICATORS).flatMap(cat => cat.indicators)
  )
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(30) // seconds

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh || !selectedStock) return

    const interval = setInterval(() => {
      fetchTechnicalAnalysis()
    }, refreshInterval * 1000)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval, selectedStock])

  const fetchTechnicalAnalysis = async () => {
    if (!selectedStock?.symbol) return

    setLoading(true)
    setError(null)

    try {
      const request: TechnicalAnalysisRequest = {
        symbol: selectedStock.symbol,
        period
      }

      const response = await fetch('http://localhost:8000/technical-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: TechnicalAnalysisResponse = await response.json()
      setAnalysis(data)
      onAnalysisComplete?.(data)
      
      // Fetch chart data separately
      await fetchChartData()
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const fetchChartData = async () => {
    if (!selectedStock?.symbol) return

    try {
      const response = await fetch(`http://localhost:8000/chart-data?symbol=${selectedStock.symbol}&period=${period}`)
      
      if (!response.ok) {
        throw new Error(`Chart data HTTP error! status: ${response.status}`)
      }

      const data: ChartData = await response.json()
      setChartData(data)
      
    } catch (err) {

      // Don't set error state for chart data failure, just log it
    }
  }

  const handleIndicatorsChange = (indicatorIds: string[]) => {
    setSelectedIndicators(indicatorIds)
  }

  const handleStockSelect = (stock: StockInfo | null) => {
    if (!stock) return
    setSelectedStock(stock)
    setAnalysis(null)
    setChartData(null)
    setError(null)
  }

  const handlePeriodChange = (newPeriod: string) => {
    setPeriod(newPeriod)
    setAnalysis(null)
    setChartData(null)
  }

  // Get AI analysis text
  const getAIAnalysis = (): string => {
    if (!analysis?.analysis) return ''
    
    if (typeof analysis.analysis === 'string') {
      return analysis.analysis
    }
    
    // Handle case where analysis might be an object
    if (typeof analysis.analysis === 'object') {
      return JSON.stringify(analysis.analysis, null, 2)
    }
    
    return ''
  }

  const aiAnalysis = getAIAnalysis()

  const periods = [
    { value: '1d', label: '1 Day' },
    { value: '5d', label: '5 Days' },
    { value: '1mo', label: '1 Month' },
    { value: '3mo', label: '3 Months' },
    { value: '6mo', label: '6 Months' },
    { value: '1y', label: '1 Year' },
    { value: '2y', label: '2 Years' },
    { value: '5y', label: '5 Years' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Enhanced Technical Analysis</h1>
                <p className="text-gray-600">Professional-grade technical analysis with customizable indicators</p>
              </div>
            </div>
            
            {/* Auto-refresh controls */}
            {selectedStock && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600">Auto-refresh</label>
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  {autoRefresh && (
                    <select
                      value={refreshInterval}
                      onChange={(e) => setRefreshInterval(Number(e.target.value))}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value={15}>15s</option>
                      <option value={30}>30s</option>
                      <option value={60}>1m</option>
                      <option value={300}>5m</option>
                    </select>
                  )}
                </div>
                <button
                  onClick={fetchTechnicalAnalysis}
                  disabled={loading}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Stock Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Stock
              </label>
              <StockSelector 
                onStockSelect={handleStockSelect}
                selectedStock={selectedStock}
              />
            </div>

            {/* Period Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Period
              </label>
              <select
                value={period}
                onChange={(e) => handlePeriodChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {periods.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

          </div>

          {/* Analysis Button */}
          {selectedStock && (
            <div className="mt-4">
              <button
                onClick={fetchTechnicalAnalysis}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-5 h-5" />
                    <span>Analyze {selectedStock.symbol}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Analysis Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <>
            {/* Market Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <BarChart3 className="w-6 h-6 mr-2 text-blue-600" />
                {selectedStock?.symbol} Analysis Summary
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-sm text-blue-600 mb-1">Current Price</div>
                  <div className="text-2xl font-bold text-blue-900">
                    ${analysis.current_price?.toFixed(2) || 'N/A'}
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm text-green-600 mb-1">RSI</div>
                  <div className="text-2xl font-bold text-green-900">
                    {analysis.rsi?.toFixed(2) || 'N/A'}
                  </div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="text-sm text-purple-600 mb-1">MACD</div>
                  <div className="text-2xl font-bold text-purple-900">
                    {analysis.macd?.toFixed(4) || 'N/A'}
                  </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="text-sm text-orange-600 mb-1">Volume Ratio</div>
                  <div className="text-2xl font-bold text-orange-900">
                    {analysis.volume_ratio?.toFixed(2) || 'N/A'}
                  </div>
                </div>
              </div>
            </div>

            {/* Unified Technical Chart */}
            {chartData && (
              <UnifiedTechnicalChart
                data={chartData.chart_data}
                symbol={chartData.symbol}
                period={chartData.period}
                selectedIndicators={selectedIndicators}
                onIndicatorsChange={handleIndicatorsChange}
              />
            )}

            {/* Enhanced AI Technical Analysis */}
            {aiAnalysis && (
              <EnhancedAITechnicalAnalysis 
                analysis={aiAnalysis} 
                rawData={analysis}
                recommendation={analysis?.recommendation}
                confidence={analysis?.confidence_level}
              priceTarget={analysis?.price_target?.toString()}
              riskLevel={analysis?.risk_level}
              entryPoint={analysis?.entry_point}
              stopLoss={analysis?.stop_loss}
              timeHorizon={analysis?.time_horizon}
              />
            )}
          </>
        )}

        {/* Getting Started Message */}
        {!selectedStock && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Professional Technical Analysis
            </h3>
            <p className="text-gray-600 mb-6">
              Select a stock symbol above to begin comprehensive technical analysis with customizable indicators.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">50+ Technical Indicators</h4>
                <p className="text-sm text-gray-600">
                  Choose from moving averages, oscillators, volume indicators, and more.
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Interactive Charts</h4>
                <p className="text-sm text-gray-600">
                  Dynamic, responsive charts that update based on your indicator selection.
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">AI-Powered Analysis</h4>
                <p className="text-sm text-gray-600">
                  Get comprehensive analysis and insights powered by advanced AI models.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Chat Widget */}
      <TechnicalChatWidget symbol={selectedStock?.symbol} />
    </div>
  )
}

export default EnhancedTechnicalAnalysis
