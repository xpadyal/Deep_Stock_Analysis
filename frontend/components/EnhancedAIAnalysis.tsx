'use client'

import React, { useState } from 'react'
import { ChevronDown, ChevronRight, BarChart3, TrendingUp, Activity, AlertTriangle, Shield } from 'lucide-react'

interface EnhancedAIAnalysisProps {
  analysis: string
}

const EnhancedAIAnalysis: React.FC<EnhancedAIAnalysisProps> = ({ analysis }) => {
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({})

  const toggleSection = (sectionKey: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }))
  }

  // Parse the analysis text to extract structured data
  const parseAnalysis = (text: string) => {
    const lines = text.split('\n')
    const result: any = {
      title: '',
      currentPrice: '',
      change: '',
      technicalIndicators: [],
      performanceMetrics: [],
      analysis: [],
      recommendation: '',
      confidence: '',
      priceTarget: '',
      riskLevel: ''
    }

    let currentSection = ''
    
    for (const line of lines) {
      const trimmedLine = line.trim()
      
      if (trimmedLine.startsWith('**Technical Analysis for')) {
        result.title = trimmedLine.replace(/\*\*/g, '')
      } else if (trimmedLine.startsWith('**Current Price:**')) {
        result.currentPrice = trimmedLine.replace(/\*\*Current Price:\*\*\s*/, '')
      } else if (trimmedLine.startsWith('**Change:**')) {
        result.change = trimmedLine.replace(/\*\*Change:\*\*\s*/, '')
      } else if (trimmedLine.startsWith('**Technical Indicators:**')) {
        currentSection = 'technicalIndicators'
      } else if (trimmedLine.startsWith('**Performance Metrics:**')) {
        currentSection = 'performanceMetrics'
      } else if (trimmedLine.startsWith('**Analysis:**')) {
        currentSection = 'analysis'
      } else if (trimmedLine.startsWith('**Recommendation:**')) {
        result.recommendation = trimmedLine.replace(/\*\*Recommendation:\*\*\s*/, '')
      } else if (trimmedLine.startsWith('**Confidence:**')) {
        result.confidence = trimmedLine.replace(/\*\*Confidence:\*\*\s*/, '')
      } else if (trimmedLine.startsWith('**Price Target:**')) {
        result.priceTarget = trimmedLine.replace(/\*\*Price Target:\*\*\s*/, '')
      } else if (trimmedLine.startsWith('**Risk Level:**')) {
        result.riskLevel = trimmedLine.replace(/\*\*Risk Level:\*\*\s*/, '')
      } else if (trimmedLine.startsWith('•') && currentSection) {
        const content = trimmedLine.replace(/^•\s*/, '')
        if (currentSection === 'technicalIndicators') {
          result.technicalIndicators.push(content)
        } else if (currentSection === 'performanceMetrics') {
          result.performanceMetrics.push(content)
        }
      } else if (trimmedLine.startsWith('-') && currentSection === 'analysis') {
        const content = trimmedLine.replace(/^-\s*/, '')
        result.analysis.push(content)
      }
    }
    
    return result
  }

  const parsedData = parseAnalysis(analysis)

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation?.toUpperCase()) {
      case 'BUY': return 'text-green-700 bg-green-50 border-green-200'
      case 'SELL': return 'text-red-700 bg-red-50 border-red-200'
      case 'HOLD': return 'text-yellow-700 bg-yellow-50 border-yellow-200'
      default: return 'text-gray-700 bg-gray-50 border-gray-200'
    }
  }

  const getConfidenceColor = (confidence: string) => {
    switch (confidence?.toLowerCase()) {
      case 'high': return 'text-green-700 bg-green-100'
      case 'medium': return 'text-yellow-700 bg-yellow-100'
      case 'low': return 'text-red-700 bg-red-100'
      default: return 'text-gray-700 bg-gray-100'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case 'high': return 'text-red-700 bg-red-100'
      case 'medium': return 'text-yellow-700 bg-yellow-100'
      case 'low': return 'text-green-700 bg-green-100'
      default: return 'text-gray-700 bg-gray-100'
    }
  }

  const getIndicatorIcon = (indicator: string) => {
    if (indicator.includes('RSI')) {
      return '📊'
    } else if (indicator.includes('MACD')) {
      return '📈'
    } else if (indicator.includes('Moving Averages')) {
      return '📉'
    } else if (indicator.includes('Bollinger Bands')) {
      return '🎯'
    }
    return '📊'
  }

  const getAnalysisIcon = (analysis: string) => {
    if (analysis.includes('bullish') || analysis.includes('strong')) {
      return '🟢'
    } else if (analysis.includes('bearish') || analysis.includes('weak')) {
      return '🔴'
    } else if (analysis.includes('neutral') || analysis.includes('mixed')) {
      return '🟡'
    }
    return '📊'
  }

  const getSectionIcon = (analysisType: string) => {
    if (analysisType.toLowerCase().includes('price action')) {
      return <BarChart3 className="w-5 h-5" />
    } else if (analysisType.toLowerCase().includes('rsi')) {
      return <TrendingUp className="w-5 h-5" />
    } else if (analysisType.toLowerCase().includes('macd')) {
      return <Activity className="w-5 h-5" />
    } else if (analysisType.toLowerCase().includes('volume')) {
      return <BarChart3 className="w-5 h-5" />
    } else if (analysisType.toLowerCase().includes('risk')) {
      return <AlertTriangle className="w-5 h-5" />
    }
    return <Shield className="w-5 h-5" />
  }

  const getDetailedExplanation = (analysisType: string, summary: string) => {
    const type = analysisType.toLowerCase()
    
    // Get the actual detailed analysis from the parsed data
    const fullAnalysisText = parsedData.analysis.find((item: string) => 
      item.toLowerCase().includes(type.split(' ')[0])
    ) || summary
    
    // Extract the detailed explanation part (after the colon)
    const detailedExplanation = fullAnalysisText.includes(':') 
      ? fullAnalysisText.split(':').slice(1).join(':').trim()
      : summary
    
    return {
      title: analysisType,
      explanation: detailedExplanation,
      details: [
        "This analysis is based on real-time technical indicators and market data",
        "The assessment considers multiple factors including price action, momentum, and volume", 
        "Recommendations are generated using comprehensive technical analysis algorithms",
        "All values and assessments reflect current market conditions"
      ],
      technicalDetails: getTechnicalDetailsForType(type),
      rawAnalysis: fullAnalysisText
    }
  }

  const getTechnicalDetailsForType = (type: string) => {
    if (type.includes('price action')) {
      return [
        "Analyzes current price position relative to key moving averages (20-day, 50-day)",
        "Evaluates support and resistance levels based on recent trading activity",
        "Assesses price momentum and trend direction indicators",
        "Identifies breakout patterns and consolidation phases"
      ]
    } else if (type.includes('rsi')) {
      return [
        "RSI values above 70 indicate overbought conditions",
        "RSI values below 30 indicate oversold conditions", 
        "Current RSI level provides momentum insight",
        "Helps identify potential reversal points"
      ]
    } else if (type.includes('macd')) {
      return [
        "MACD above signal line indicates bullish momentum",
        "MACD below signal line indicates bearish momentum",
        "Crossovers provide entry/exit signals",
        "Histogram shows momentum acceleration/deceleration"
      ]
    } else if (type.includes('volume')) {
      return [
        "High volume confirms price movements and trends",
        "Low volume may indicate lack of conviction",
        "Volume spikes often precede significant price moves",
        "Institutional vs retail activity indicators"
      ]
    } else if (type.includes('risk')) {
      return [
        "Volatility measures price swing magnitude",
        "High volatility indicates higher risk/reward potential",
        "Risk assessment considers historical price behavior",
        "Helps determine appropriate position sizing"
      ]
    }
    
    return [
      "Comprehensive technical analysis methodology",
      "Multi-indicator confluence approach",
      "Real-time market data integration",
      "Algorithmic assessment and scoring"
    ]
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <h3 className="text-2xl font-bold mb-2">AI Analysis</h3>
        <p className="text-blue-100">{parsedData.title}</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Current Price & Change */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Current Price</div>
            <div className="text-2xl font-bold text-gray-900">{parsedData.currentPrice}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Daily Change</div>
            <div className="text-2xl font-bold text-gray-900">{parsedData.change}</div>
          </div>
        </div>

        {/* Technical Indicators */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
            📊 Technical Indicators
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {parsedData.technicalIndicators.map((indicator: string, index: number) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getIndicatorIcon(indicator)}</span>
                  <div className="text-sm font-medium text-gray-700">
                    {indicator.split(':')[0]}
                  </div>
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {indicator.split(':')[1]?.trim()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-green-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-green-900 mb-3 flex items-center">
            📈 Performance Metrics
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {parsedData.performanceMetrics.map((metric: string, index: number) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-green-200">
                <div className="text-sm font-medium text-gray-700">
                  {metric.split(':')[0]}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {metric.split(':')[1]?.trim()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analysis */}
        <div className="bg-purple-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-purple-900 mb-3 flex items-center">
            🔍 Technical Analysis
          </h4>
          <div className="space-y-3">
            {parsedData.analysis.map((item: string, index: number) => {
              const analysisType = item.split(':')[0]
              const summary = item.split(':')[1]?.trim() || ''
              const sectionKey = `analysis-${index}`
              const isExpanded = expandedSections[sectionKey]
              const detailedInfo = getDetailedExplanation(analysisType, summary)
              
              return (
                <div key={index} className="bg-white rounded-lg border border-purple-200 overflow-hidden">
                  <button
                    onClick={() => toggleSection(sectionKey)}
                    className="w-full p-4 flex items-center justify-between hover:bg-purple-50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {getSectionIcon(analysisType)}
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-medium text-gray-900">
                          {analysisType}:
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {summary}
                        </div>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-4">
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </button>
                  
                  {isExpanded && (
                    <div className="border-t border-purple-200 bg-gray-50 p-4">
                      <div className="space-y-4">
                        <div>
                          <h5 className="font-semibold text-gray-900 mb-2">{detailedInfo.title}</h5>
                          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                            <p className="text-sm text-blue-800 leading-relaxed font-medium">
                              {detailedInfo.explanation}
                            </p>
                          </div>
                        </div>
                        
                        <div>
                          <h6 className="font-medium text-gray-800 mb-2">Technical Analysis Details:</h6>
                          <ul className="space-y-2">
                            {detailedInfo.technicalDetails.map((detail, detailIndex) => (
                              <li key={detailIndex} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span className="text-sm text-gray-700">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h6 className="font-medium text-gray-800 mb-2">Analysis Methodology:</h6>
                          <ul className="space-y-2">
                            {detailedInfo.details.map((detail, detailIndex) => (
                              <li key={detailIndex} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span className="text-sm text-gray-700">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-purple-200">
                          <div className="flex items-start gap-2">
                            <span className="text-lg mt-0.5">{getAnalysisIcon(item)}</span>
                            <div className="text-sm text-gray-700">
                              <span className="font-medium">AI Assessment:</span>
                              <span className="ml-1">{summary}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Recommendation Summary */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border-2 border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            🎯 Trading Recommendation
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Recommendation</div>
              <div className={`px-3 py-2 rounded-full text-sm font-bold border ${getRecommendationColor(parsedData.recommendation)}`}>
                {parsedData.recommendation}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Confidence</div>
              <div className={`px-3 py-2 rounded-full text-sm font-bold ${getConfidenceColor(parsedData.confidence)}`}>
                {parsedData.confidence}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Price Target</div>
              <div className="px-3 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                {parsedData.priceTarget}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Risk Level</div>
              <div className={`px-3 py-2 rounded-full text-sm font-bold ${getRiskColor(parsedData.riskLevel)}`}>
                {parsedData.riskLevel}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnhancedAIAnalysis
