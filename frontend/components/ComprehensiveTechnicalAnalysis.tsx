'use client'

import React, { useState } from 'react'
import { 
  ChevronDown, 
  ChevronRight, 
  BarChart3, 
  TrendingUp, 
  Activity, 
  AlertTriangle, 
  Shield,
  DollarSign,
  Target,
  Clock,
  Zap,
  TrendingDown,
  Minus
} from 'lucide-react'

interface ComprehensiveTechnicalAnalysisProps {
  analysis: string
}

interface ParsedAnalysis {
  title: string
  marketData: {
    price: string
    previousClose: string
    dailyChange: string
    volume: string
    marketCap: string
  }
  technicalIndicators: {
    momentum: Array<{name: string, value: string, status: string}>
    movingAverages: Array<{name: string, value: string, status: string}>
    bollingerBands: Array<{name: string, value: string, status: string}>
    supportResistance: Array<{name: string, value: string, percentage: string}>
  }
  volumeAnalysis: Array<{name: string, value: string, status: string}>
  performanceMetrics: Array<{name: string, value: string, status: string}>
  comprehensiveAnalysis: {
    priceAction: {status: string, description: string}
    technicalSignals: Array<{name: string, description: string}>
    volumeConfirmation: {status: string, description: string}
    riskAssessment: Array<{name: string, description: string}>
  }
  tradingRecommendation: {
    primarySignal: string
    confidenceLevel: string
    priceTarget: string
    stopLoss: string
    riskLevel: string
    entryPoint: string
    timeHorizon: string
    keyFactors: string
  }
}

const ComprehensiveTechnicalAnalysis: React.FC<ComprehensiveTechnicalAnalysisProps> = ({ analysis }) => {
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({})

  const toggleSection = (sectionKey: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }))
  }

  // Helper function to parse markdown-style formatting
  const parseMarkdownText = (text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold text
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic text
      .replace(/•\s*/g, '• ') // Bullet points
      .replace(/\n/g, '<br/>') // Line breaks
  }

  // Helper function to extract clean text without markdown formatting
  const extractCleanText = (text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold formatting
      .replace(/\*(.*?)\*/g, '$1') // Remove italic formatting
      .trim()
  }

  // Enhanced parser for the comprehensive analysis format
  const parseComprehensiveAnalysis = (text: string): ParsedAnalysis => {
    const lines = text.split('\n')
    
    const result: ParsedAnalysis = {
      title: '',
      marketData: {
        price: '',
        previousClose: '',
        dailyChange: '',
        volume: '',
        marketCap: ''
      },
      technicalIndicators: {
        momentum: [],
        movingAverages: [],
        bollingerBands: [],
        supportResistance: []
      },
      volumeAnalysis: [],
      performanceMetrics: [],
      comprehensiveAnalysis: {
        priceAction: {status: '', description: ''},
        technicalSignals: [],
        volumeConfirmation: {status: '', description: ''},
        riskAssessment: []
      },
      tradingRecommendation: {
        primarySignal: '',
        confidenceLevel: '',
        priceTarget: '',
        stopLoss: '',
        riskLevel: '',
        entryPoint: '',
        timeHorizon: '',
        keyFactors: ''
      }
    }

    let currentSection = ''
    let currentSubsection = ''

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      
      // Parse title
      if (line.startsWith('**Comprehensive Technical Analysis for')) {
        result.title = extractCleanText(line)
      }
      
      // Parse market data section
      else if (line.startsWith('## 📊 CURRENT MARKET DATA')) {
        currentSection = 'marketData'
        continue
      }
      
      // Parse technical indicators section
      else if (line.startsWith('## 📈 TECHNICAL INDICATORS')) {
        currentSection = 'technicalIndicators'
        continue
      }
      
      // Parse volume analysis section
      else if (line.startsWith('## 📉 VOLUME ANALYSIS')) {
        currentSection = 'volumeAnalysis'
        continue
      }
      
      // Parse performance metrics section
      else if (line.startsWith('## 📈 PERFORMANCE METRICS')) {
        currentSection = 'performanceMetrics'
        continue
      }
      
      // Parse comprehensive analysis section
      else if (line.startsWith('## 🔍 COMPREHENSIVE ANALYSIS')) {
        currentSection = 'comprehensiveAnalysis'
        continue
      }
      
      // Parse trading recommendation section
      else if (line.startsWith('## 🎯 TRADING RECOMMENDATION')) {
        currentSection = 'tradingRecommendation'
        continue
      }
      
      // Parse subsections
      else if (line.startsWith('### Momentum Indicators')) {
        currentSubsection = 'momentum'
      }
      else if (line.startsWith('### Moving Averages')) {
        currentSubsection = 'movingAverages'
      }
      else if (line.startsWith('### Bollinger Bands')) {
        currentSubsection = 'bollingerBands'
      }
      else if (line.startsWith('### Support & Resistance')) {
        currentSubsection = 'supportResistance'
      }
      else if (line.startsWith('### Price Action Assessment')) {
        currentSubsection = 'priceAction'
      }
      else if (line.startsWith('### Technical Signal Analysis')) {
        currentSubsection = 'technicalSignals'
      }
      else if (line.startsWith('### Volume Confirmation')) {
        currentSubsection = 'volumeConfirmation'
      }
      else if (line.startsWith('### Risk Assessment')) {
        currentSubsection = 'riskAssessment'
      }
      else if (line.startsWith('### Primary Signal')) {
        currentSubsection = 'primarySignal'
      }
      else if (line.startsWith('### Confidence Level')) {
        currentSubsection = 'confidenceLevel'
      }
      else if (line.startsWith('### Price Targets & Risk Management')) {
        currentSubsection = 'priceTargets'
      }
      else if (line.startsWith('### Key Factors')) {
        currentSubsection = 'keyFactors'
      }
      
      // Parse data based on current section
      if (currentSection === 'marketData' && line.startsWith('**Current Price:**')) {
        result.marketData.price = extractCleanText(line.replace(/\*\*Current Price:\*\*\s*/, ''))
      }
      else if (currentSection === 'marketData' && line.startsWith('**Previous Close:**')) {
        result.marketData.previousClose = extractCleanText(line.replace(/\*\*Previous Close:\*\*\s*/, ''))
      }
      else if (currentSection === 'marketData' && line.startsWith('**Daily Change:**')) {
        result.marketData.dailyChange = extractCleanText(line.replace(/\*\*Daily Change:\*\*\s*/, ''))
      }
      else if (currentSection === 'marketData' && line.startsWith('**Volume:**')) {
        result.marketData.volume = extractCleanText(line.replace(/\*\*Volume:\*\*\s*/, ''))
      }
      else if (currentSection === 'marketData' && line.startsWith('**Market Cap:**')) {
        result.marketData.marketCap = extractCleanText(line.replace(/\*\*Market Cap:\*\*\s*/, ''))
      }
      
      // Parse technical indicators
      else if (currentSection === 'technicalIndicators' && line.startsWith('•')) {
        const content = line.replace(/^•\s*/, '')
        const [name, ...rest] = content.split(':')
        const valueAndStatus = rest.join(':').trim()
        
        if (currentSubsection === 'momentum') {
          result.technicalIndicators.momentum.push({
            name: extractCleanText(name.trim()),
            value: extractCleanText(valueAndStatus),
            status: extractStatus(valueAndStatus)
          })
        }
        else if (currentSubsection === 'movingAverages') {
          result.technicalIndicators.movingAverages.push({
            name: extractCleanText(name.trim()),
            value: extractCleanText(valueAndStatus),
            status: extractStatus(valueAndStatus)
          })
        }
        else if (currentSubsection === 'bollingerBands') {
          result.technicalIndicators.bollingerBands.push({
            name: extractCleanText(name.trim()),
            value: extractCleanText(valueAndStatus),
            status: ''
          })
        }
        else if (currentSubsection === 'supportResistance') {
          const [value, percentage] = valueAndStatus.split('(')
          result.technicalIndicators.supportResistance.push({
            name: extractCleanText(name.trim()),
            value: extractCleanText(value.trim()),
            percentage: percentage ? extractCleanText(percentage.replace(')', '').trim()) : ''
          })
        }
      }
      
      // Parse volume analysis
      else if (currentSection === 'volumeAnalysis' && line.startsWith('•')) {
        const content = line.replace(/^•\s*/, '')
        const [name, ...rest] = content.split(':')
        const valueAndStatus = rest.join(':').trim()
        
        result.volumeAnalysis.push({
          name: extractCleanText(name.trim()),
          value: extractCleanText(valueAndStatus),
          status: extractStatus(valueAndStatus)
        })
      }
      
      // Parse performance metrics
      else if (currentSection === 'performanceMetrics' && line.startsWith('•')) {
        const content = line.replace(/^•\s*/, '')
        const [name, ...rest] = content.split(':')
        const valueAndStatus = rest.join(':').trim()
        
        result.performanceMetrics.push({
          name: extractCleanText(name.trim()),
          value: extractCleanText(valueAndStatus),
          status: extractStatus(valueAndStatus)
        })
      }
      
      // Parse comprehensive analysis
      else if (currentSection === 'comprehensiveAnalysis') {
        if (currentSubsection === 'priceAction' && line.startsWith('🟢') || line.startsWith('🔴') || line.startsWith('⚪')) {
          result.comprehensiveAnalysis.priceAction.status = line
        }
        else if (currentSubsection === 'priceAction' && line.startsWith('-')) {
          result.comprehensiveAnalysis.priceAction.description = extractCleanText(line.replace(/^-\s*/, ''))
        }
        else if (currentSubsection === 'technicalSignals' && line.startsWith('•')) {
          const content = line.replace(/^•\s*/, '')
          const [name, description] = content.split(':')
          result.comprehensiveAnalysis.technicalSignals.push({
            name: extractCleanText(name.trim()),
            description: extractCleanText(description.trim())
          })
        }
        else if (currentSubsection === 'volumeConfirmation' && (line.startsWith('🟢') || line.startsWith('🔴') || line.startsWith('⚪'))) {
          result.comprehensiveAnalysis.volumeConfirmation.status = line
        }
        else if (currentSubsection === 'volumeConfirmation' && line.startsWith('-')) {
          result.comprehensiveAnalysis.volumeConfirmation.description = extractCleanText(line.replace(/^-\s*/, ''))
        }
        else if (currentSubsection === 'riskAssessment' && line.startsWith('•')) {
          const content = line.replace(/^•\s*/, '')
          const [name, description] = content.split(':')
          result.comprehensiveAnalysis.riskAssessment.push({
            name: extractCleanText(name.trim()),
            description: extractCleanText(description.trim())
          })
        }
      }
      
      // Parse trading recommendation
      else if (currentSection === 'tradingRecommendation') {
        if (currentSubsection === 'primarySignal' && (line.startsWith('🟢') || line.startsWith('🔴') || line.startsWith('⚪'))) {
          result.tradingRecommendation.primarySignal = extractCleanText(line)
        }
        else if (currentSubsection === 'confidenceLevel' && (line.startsWith('🟢') || line.startsWith('🔴') || line.startsWith('⚪'))) {
          result.tradingRecommendation.confidenceLevel = extractCleanText(line)
        }
        else if (currentSubsection === 'priceTargets' && line.startsWith('•')) {
          const content = line.replace(/^•\s*/, '')
          if (content.includes('Price Target:')) {
            result.tradingRecommendation.priceTarget = extractCleanText(content.replace(/\*\*Price Target:\*\*\s*/, ''))
          }
          else if (content.includes('Stop Loss:')) {
            result.tradingRecommendation.stopLoss = extractCleanText(content.replace(/\*\*Stop Loss:\*\*\s*/, ''))
          }
          else if (content.includes('Risk Level:')) {
            result.tradingRecommendation.riskLevel = extractCleanText(content.replace(/\*\*Risk Level:\*\*\s*/, ''))
          }
          else if (content.includes('Entry Point:')) {
            result.tradingRecommendation.entryPoint = extractCleanText(content.replace(/\*\*Entry Point:\*\*\s*/, ''))
          }
          else if (content.includes('Time Horizon:')) {
            result.tradingRecommendation.timeHorizon = extractCleanText(content.replace(/\*\*Time Horizon:\*\*\s*/, ''))
          }
        }
        else if (currentSubsection === 'keyFactors' && (line.startsWith('✅') || line.startsWith('❌') || line.startsWith('⚪'))) {
          result.tradingRecommendation.keyFactors = line
        }
      }
    }
    
    return result
  }

  const extractStatus = (text: string): string => {
    if (text.includes('🟢')) return 'bullish'
    if (text.includes('🔴')) return 'bearish'
    if (text.includes('⚪')) return 'neutral'
    return 'neutral'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'bullish': return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'bearish': return <TrendingDown className="w-4 h-4 text-red-600" />
      case 'neutral': return <Minus className="w-4 h-4 text-yellow-600" />
      default: return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'bullish': return 'text-green-700 bg-green-50 border-green-200'
      case 'bearish': return 'text-red-700 bg-red-50 border-red-200'
      case 'neutral': return 'text-yellow-700 bg-yellow-50 border-yellow-200'
      default: return 'text-gray-700 bg-gray-50 border-gray-200'
    }
  }

  const getRecommendationColor = (recommendation: string) => {
    if (recommendation.includes('🟢')) return 'text-green-700 bg-green-50 border-green-200'
    if (recommendation.includes('🔴')) return 'text-red-700 bg-red-50 border-red-200'
    if (recommendation.includes('⚪')) return 'text-yellow-700 bg-yellow-50 border-yellow-200'
    return 'text-gray-700 bg-gray-50 border-gray-200'
  }

  // Component to safely render HTML content
  const SafeHTML = ({ content }: { content: string }) => {
    return <div dangerouslySetInnerHTML={{ __html: content }} />
  }

  const parsedData = parseComprehensiveAnalysis(analysis)

  // Debug: Log the parsed data

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <h3 className="text-2xl font-bold mb-2">Comprehensive Technical Analysis</h3>
        <p className="text-blue-100">{parsedData.title}</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Market Data */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <DollarSign className="w-5 h-5 mr-2" />
            Current Market Data
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Current Price</div>
              <div className="text-lg font-bold text-gray-900">{parsedData.marketData.price}</div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Previous Close</div>
              <div className="text-lg font-bold text-gray-900">{parsedData.marketData.previousClose}</div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Daily Change</div>
              <div className="text-lg font-bold text-gray-900">{parsedData.marketData.dailyChange}</div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Volume</div>
              <div className="text-lg font-bold text-gray-900">{parsedData.marketData.volume}</div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Market Cap</div>
              <div className="text-lg font-bold text-gray-900">{parsedData.marketData.marketCap}</div>
            </div>
          </div>
        </div>

        {/* Technical Indicators */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Technical Indicators
          </h4>
          
          {/* Momentum Indicators */}
          <div className="mb-4">
            <h5 className="text-md font-medium text-blue-800 mb-2">Momentum Indicators</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {parsedData.technicalIndicators.momentum.map((indicator, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-700">{indicator.name}</div>
                    {getStatusIcon(indicator.status)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    <SafeHTML content={parseMarkdownText(indicator.value)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Moving Averages */}
          <div className="mb-4">
            <h5 className="text-md font-medium text-blue-800 mb-2">Moving Averages</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {parsedData.technicalIndicators.movingAverages.map((indicator, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-700">{indicator.name}</div>
                    {getStatusIcon(indicator.status)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    <SafeHTML content={parseMarkdownText(indicator.value)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bollinger Bands */}
          <div className="mb-4">
            <h5 className="text-md font-medium text-blue-800 mb-2">Bollinger Bands</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {parsedData.technicalIndicators.bollingerBands.map((indicator, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                  <div className="text-sm font-medium text-gray-700">{indicator.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    <SafeHTML content={parseMarkdownText(indicator.value)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support & Resistance */}
          <div>
            <h5 className="text-md font-medium text-blue-800 mb-2">Support & Resistance</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {parsedData.technicalIndicators.supportResistance.map((indicator, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                  <div className="text-sm font-medium text-gray-700">{indicator.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    <SafeHTML content={parseMarkdownText(indicator.value)} />
                  </div>
                  {indicator.percentage && (
                    <div className="text-xs text-blue-600 mt-1">{indicator.percentage}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Volume Analysis */}
        <div className="bg-green-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-green-900 mb-4 flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            Volume Analysis
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {parsedData.volumeAnalysis.map((item, index) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-green-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-700">{item.name}</div>
                  {getStatusIcon(item.status)}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  <SafeHTML content={parseMarkdownText(item.value)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-purple-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-purple-900 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Performance Metrics
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {parsedData.performanceMetrics.map((metric, index) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-purple-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-700">{metric.name}</div>
                  {getStatusIcon(metric.status)}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  <SafeHTML content={parseMarkdownText(metric.value)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comprehensive Analysis */}
        <div className="bg-orange-50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-orange-900 mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Comprehensive Analysis
          </h4>
          
          {/* Price Action Assessment */}
          <div className="mb-4">
            <h5 className="text-md font-medium text-orange-800 mb-2">Price Action Assessment</h5>
            <div className="bg-white rounded-lg p-3 border border-orange-200">
              <div className="text-sm font-medium text-gray-900 mb-1">{parsedData.comprehensiveAnalysis.priceAction.status}</div>
              <div className="text-sm text-gray-600">
                <SafeHTML content={parseMarkdownText(parsedData.comprehensiveAnalysis.priceAction.description)} />
              </div>
            </div>
          </div>

          {/* Technical Signal Analysis */}
          <div className="mb-4">
            <h5 className="text-md font-medium text-orange-800 mb-2">Technical Signal Analysis</h5>
            <div className="space-y-2">
              {parsedData.comprehensiveAnalysis.technicalSignals.map((signal, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-orange-200">
                  <div className="text-sm font-medium text-gray-700">{signal.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    <SafeHTML content={parseMarkdownText(signal.description)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Volume Confirmation */}
          <div className="mb-4">
            <h5 className="text-md font-medium text-orange-800 mb-2">Volume Confirmation</h5>
            <div className="bg-white rounded-lg p-3 border border-orange-200">
              <div className="text-sm font-medium text-gray-900 mb-1">{parsedData.comprehensiveAnalysis.volumeConfirmation.status}</div>
              <div className="text-sm text-gray-600">
                <SafeHTML content={parseMarkdownText(parsedData.comprehensiveAnalysis.volumeConfirmation.description)} />
              </div>
            </div>
          </div>

          {/* Risk Assessment */}
          <div>
            <h5 className="text-md font-medium text-orange-800 mb-2">Risk Assessment</h5>
            <div className="space-y-2">
              {parsedData.comprehensiveAnalysis.riskAssessment.map((risk, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-orange-200">
                  <div className="text-sm font-medium text-gray-700">{risk.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    <SafeHTML content={parseMarkdownText(risk.description)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trading Recommendation */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border-2 border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Trading Recommendation
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Primary Signal</div>
              <div className={`px-3 py-2 rounded-full text-sm font-bold border ${getRecommendationColor(parsedData.tradingRecommendation.primarySignal)}`}>
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.primarySignal)} />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Confidence Level</div>
              <div className={`px-3 py-2 rounded-full text-sm font-bold ${getRecommendationColor(parsedData.tradingRecommendation.confidenceLevel)}`}>
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.confidenceLevel)} />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Price Target</div>
              <div className="px-3 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.priceTarget)} />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Risk Level</div>
              <div className={`px-3 py-2 rounded-full text-sm font-bold ${getRecommendationColor(parsedData.tradingRecommendation.riskLevel)}`}>
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.riskLevel)} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Stop Loss</div>
              <div className="px-3 py-2 bg-red-100 text-red-700 rounded-full text-sm font-bold">
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.stopLoss)} />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Entry Point</div>
              <div className="px-3 py-2 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.entryPoint)} />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Time Horizon</div>
              <div className="px-3 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-bold">
                <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.timeHorizon)} />
              </div>
            </div>
          </div>

          {/* Key Factors */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h5 className="text-md font-medium text-gray-800 mb-2">Key Factors</h5>
            <div className="text-sm text-gray-700">
              <SafeHTML content={parseMarkdownText(parsedData.tradingRecommendation.keyFactors)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ComprehensiveTechnicalAnalysis
