'use client'

import React, { useState } from 'react'
import { 
  TechnicalAnalysisRequest, 
  TechnicalAnalysisResponse,
  StockInfo,
  ChartData
} from '../types/api'
import StockSelector from './StockSelector'
import PriceChart from './charts/PriceChart'
import VolumeChart from './charts/VolumeChart'
import RSIChart from './charts/RSIChart'
import MACDChart from './charts/MACDChart'
import EnhancedAIAnalysis from './EnhancedAIAnalysis'
import ComprehensiveTechnicalAnalysis from './ComprehensiveTechnicalAnalysis'
import EnhancedAITechnicalAnalysis from './EnhancedAITechnicalAnalysis'
import TechnicalChatWidget from './TechnicalChatWidget'
import TechnicalIndicatorsSelector from './TechnicalIndicatorsSelector'

interface TechnicalAnalysisProps {
  onAnalysisComplete?: (analysis: TechnicalAnalysisResponse) => void
}

const TechnicalAnalysis: React.FC<TechnicalAnalysisProps> = ({ onAnalysisComplete }) => {
  const [selectedStock, setSelectedStock] = useState<StockInfo | null>(null)
  const [period, setPeriod] = useState('1y')
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(['sma_20', 'sma_50', 'rsi', 'macd', 'bollinger_bands'])
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<TechnicalAnalysisResponse | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchTechnicalAnalysis = async () => {
    if (!selectedStock?.symbol) return

    setLoading(true)
    setError(null)

    try {
      const request: TechnicalAnalysisRequest = {
        symbol: selectedStock.symbol,
        period,
        selected_indicators: selectedIndicators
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

  // Get AI analysis text
  const getAIAnalysis = (): string => {
    if (!analysis) {
      return ''
    }
    
    // First try to get analysis from the direct analysis field
    if (analysis.analysis) {
      let content = analysis.analysis
      // Remove function call syntax from the content
      content = content.replace(/<function=[^>]*>.*?<\/function>/g, '')
      content = content.replace(/<function=[^>]*>.*?<function>/g, '')
      return content.trim()
    }
    
    // Fallback to messages array if analysis field is not available
    if (analysis.messages) {
      const aiMessages = analysis.messages.filter(msg => msg.type === 'AIMessage')
      if (aiMessages.length > 0) {
        const lastAIMessage = aiMessages[aiMessages.length - 1]
        let content = lastAIMessage.content || ''
        
        // Remove function call syntax from the content
        content = content.replace(/<function=[^>]*>.*?<\/function>/g, '')
        content = content.replace(/<function=[^>]*>.*?<function>/g, '')
        
        return content.trim()
      }
    }
    
    return ''
  }

  const aiAnalysis = getAIAnalysis()

  const getRecommendationColor = (recommendation?: string) => {
    switch (recommendation?.toUpperCase()) {
      case 'BUY': return 'text-green-600 bg-green-100'
      case 'SELL': return 'text-red-600 bg-red-100'
      case 'HOLD': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getConfidenceColor = (confidence?: string) => {
    switch (confidence?.toLowerCase()) {
      case 'high': return 'text-green-600 bg-green-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const exampleStocks = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation' },
    { symbol: 'SPY', name: 'SPDR S&P 500 ETF' },
    { symbol: 'QQQ', name: 'Invesco QQQ Trust' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' }
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column - Controls & Popular Stocks */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900">Technical Analysis</h2>
          </div>

          {/* Input Controls */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Stock
              </label>
              <StockSelector
                onStockSelect={setSelectedStock}
                selectedStock={selectedStock}
                placeholder="Search for stocks..."
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="1d">1 Day</option>
                <option value="5d">5 Days</option>
                <option value="1mo">1 Month</option>
                <option value="3mo">3 Months</option>
                <option value="6mo">6 Months</option>
                <option value="1y">1 Year</option>
                <option value="2y">2 Years</option>
                <option value="5y">5 Years</option>
              </select>
            </div>

            {/* Technical Indicators Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technical Indicators (Max 8)
              </label>
              <TechnicalIndicatorsSelector
                selectedIndicators={selectedIndicators}
                onIndicatorsChange={setSelectedIndicators}
                maxSelection={8}
                showLimit={true}
              />
            </div>

            {/* Selection Status */}
            {selectedStock && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-800">Selected for analysis:</p>
                    <p className="text-sm text-green-700">
                      {selectedStock.name} ({selectedStock.symbol})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStock(null)}
                    className="text-sm text-green-600 hover:text-green-800 underline"
                    disabled={loading}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={fetchTechnicalAnalysis}
            disabled={!selectedStock || loading}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Analyze Stock</span>
              </>
            )}
          </button>

          {/* Popular Stocks */}
          <div className="mt-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Popular stocks:</p>
            <div className="grid grid-cols-2 gap-2">
              {exampleStocks.map((stock, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedStock({ 
                    symbol: stock.symbol, 
                    name: stock.name, 
                    price: 0, 
                    currency: 'USD', 
                    exchange: 'NASDAQ' 
                  })}
                  disabled={loading}
                  className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 font-medium text-center"
                >
                  {stock.symbol}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Technical Features */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mt-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Technical Features</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Price Charts</p>
                <p className="text-sm text-gray-600">Candlestick and line charts with indicators</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Technical Indicators</p>
                <p className="text-sm text-gray-600">RSI, MACD, moving averages & more</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">AI Insights</p>
                <p className="text-sm text-gray-600">Machine learning analysis and recommendations</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Results */}
      <div className="lg:col-span-2">
        {error && (
          <div className="bg-white rounded-2xl shadow-lg border border-red-200 p-6">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-red-800 mb-2">Analysis Failed</h3>
                <p className="text-red-700">{error}</p>
                <button 
                  onClick={() => setError(null)}
                  className="mt-3 text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {!selectedStock && !loading && !error && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Start Technical Analysis</h3>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Select a stock from the list or search for one to get comprehensive technical analysis with charts and AI insights.
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Price charts</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Technical indicators</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>AI recommendations</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {analysis && (
          <>
          {/* Recommendation */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Recommendation</h3>
            <div className="flex flex-wrap gap-4">
              {analysis.recommendation && (
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${getRecommendationColor(analysis.recommendation)}`}>
                  {analysis.recommendation}
                </div>
              )}
              {analysis.confidence_level && (
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${getConfidenceColor(analysis.confidence_level)}`}>
                  {analysis.confidence_level} Confidence
                </div>
              )}
              {analysis.price_target && (
                <div className="px-4 py-2 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                  Target: ${analysis.price_target}
                </div>
              )}
              {analysis.risk_level && (
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                  analysis.risk_level.toLowerCase() === 'high' ? 'bg-red-100 text-red-600' :
                  analysis.risk_level.toLowerCase() === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-green-100 text-green-600'
                }`}>
                  Risk: {analysis.risk_level}
                </div>
              )}
            </div>
          </div>

          {/* Charts */}
          {chartData ? (
            <>
              <PriceChart 
                data={chartData.chart_data}
                symbol={chartData.symbol}
                period={chartData.period}
                dateRange={chartData.date_range}
              />

              <RSIChart 
                data={chartData.chart_data}
                symbol={chartData.symbol}
                period={chartData.period}
              />

              <MACDChart 
                data={chartData.chart_data}
                symbol={chartData.symbol}
                period={chartData.period}
              />

              <VolumeChart 
                data={chartData.chart_data}
                symbol={chartData.symbol}
                period={chartData.period}
              />
            </>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">No Chart Data Available</h3>
              <p className="text-gray-600">
                The technical analysis completed but no chart data was returned. 
                Check the browser console for debug information.
              </p>
            </div>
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
      </div>

      {/* Floating Chat Widget */}
      <TechnicalChatWidget symbol={selectedStock?.symbol} />
    </div>
  )
}

export default TechnicalAnalysis