'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { 
  Brain,
  Copy, 
  CheckCircle,
  ExternalLink,
  BarChart3,
  Star,
  TrendingUp,
  DollarSign
} from 'lucide-react'
import { ResearchResponse, SourceInfo } from '@/types/api'

interface EnhancedResearchResultsProps {
  results: ResearchResponse
}

const EnhancedResearchResults: React.FC<EnhancedResearchResultsProps> = ({ results }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Separate messages by analysis type based on content
  const categorizeMessages = () => {
    const research_messages: any[] = []
    const financial_messages: any[] = []
    const synthesis_messages: any[] = []
    
    results.messages.forEach(msg => {
      if (msg.type.toLowerCase().includes('ai') && msg.content.trim().length > 50) {
        const content = msg.content.toLowerCase()
        
        // Detect research/news analysis (contains news, technical analysis, etc.)
        if (content.includes('news') || content.includes('technical') || content.includes('market sentiment') || 
            content.includes('peer comparison') || content.includes('stock research') || msg.sources) {
          research_messages.push(msg)
        }
        // Detect financial analysis (contains balance sheet, income statement, etc.)
        else if (content.includes('financial') || content.includes('balance sheet') || 
                 content.includes('income statement') || content.includes('cash flow') || 
                 content.includes('dividend') || content.includes('financial health')) {
          financial_messages.push(msg)
        }
        // Detect synthesis (contains comprehensive, investment, recommendation)
        else if (content.includes('comprehensive investment') || content.includes('investment report') ||
                 content.includes('executive summary') || content.includes('bull case') || 
                 content.includes('bear case') || content.includes('investment strategy')) {
          synthesis_messages.push(msg)
        }
        // Default to research if can't categorize
        else {
          research_messages.push(msg)
        }
      }
    })
    
    return { research_messages, financial_messages, synthesis_messages }
  }

  const { research_messages, financial_messages, synthesis_messages } = categorizeMessages()

  // Extract research symbol from content or topic
  const extractSymbol = (topic: string): string => {
    const symbolMatch = topic.match(/(?:for|of|about)\s+([A-Z]{1,5})\b/i) || 
                       topic.match(/\b([A-Z]{1,5})\s+(?:stock|analysis)/i) ||
                       topic.match(/\b([A-Z]{1,5})\b/)
    return symbolMatch ? symbolMatch[1].toUpperCase() : 'Stock'
  }

  const symbol = extractSymbol(results.topic)

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {

    }
  }

  // Collect all sources from messages
  const allSources: SourceInfo[] = []
  results.messages.forEach(msg => {
    if (msg.sources) {
      allSources.push(...msg.sources)
    }
  })

  // Remove duplicates
  const uniqueSources = allSources.filter((source, index, self) => 
    index === self.findIndex(s => s.url === source.url)
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white rounded-xl">
        <div className="flex items-center mb-3">
          <Brain className="w-8 h-8 mr-3" />
          <div>
            <h1 className="text-3xl font-bold leading-tight">
              <span className="block">Comprehensive Research: {symbol}</span>
              <span className="block text-xl text-blue-200 font-normal mt-1">
                AI-Powered Multi-Dimensional Analysis
                </span>
            </h1>
          </div>
        </div>
        <div className="mt-2 text-sm text-blue-200">
          ✨ Enhanced with Technical Analysis • Fundamental Ratios • Peer Comparison • Market Sentiment
        </div>
      </div>

      {/* Research Analysis */}
      {/* Research & News Analysis Section */}
      {research_messages.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            <span>📈 Research & News Analysis</span>
          </h3>
          {research_messages.map((message, index) => (
            <div key={`research-${index}`}
              className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100 mb-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium text-blue-700">Market Research & Technical Analysis</span>
                </div>
                <button
                  onClick={() => copyToClipboard(message.content, index)}
                  className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors flex items-center space-x-1"
                  title="Copy analysis to clipboard"
                >
                  {copiedIndex === index ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-green-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span className="text-xs">Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="prose prose-lg max-w-none text-gray-800">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({children}) => <h1 className="text-2xl font-bold text-blue-800 mb-4">{children}</h1>,
                    h2: ({children}) => <h2 className="text-xl font-semibold text-blue-700 mb-3 mt-6">{children}</h2>,
                    h3: ({children}) => <h3 className="text-lg font-medium text-blue-600 mb-2 mt-4">{children}</h3>,
                    p: ({children}) => <p className="mb-3 leading-relaxed">{children}</p>,
                    ul: ({children}) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
                    ol: ({children}) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
                    li: ({children}) => <li className="text-gray-700">{children}</li>,
                    strong: ({children}) => <strong className="font-semibold text-blue-800">{children}</strong>,
                    em: ({children}) => <em className="italic text-blue-700">{children}</em>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Financial Analysis Section */}
      {financial_messages.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <DollarSign className="w-6 h-6 text-green-600" />
            <span>💰 Financial Statements Analysis</span>
          </h3>
          {financial_messages.map((message, index) => (
            <div key={`financial-${index}`}
              className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-100 mb-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">Financial Health & Performance</span>
                </div>
                <button
                  onClick={() => copyToClipboard(message.content, index + 1000)}
                  className="p-2 text-green-400 hover:text-green-600 hover:bg-green-100 rounded-lg transition-colors flex items-center space-x-1"
                  title="Copy analysis to clipboard"
                >
                  {copiedIndex === (index + 1000) ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-green-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span className="text-xs">Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="prose prose-lg max-w-none text-gray-800">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({children}) => <h1 className="text-2xl font-bold text-green-800 mb-4">{children}</h1>,
                    h2: ({children}) => <h2 className="text-xl font-semibold text-green-700 mb-3 mt-6">{children}</h2>,
                    h3: ({children}) => <h3 className="text-lg font-medium text-green-600 mb-2 mt-4">{children}</h3>,
                    p: ({children}) => <p className="mb-3 leading-relaxed">{children}</p>,
                    ul: ({children}) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
                    ol: ({children}) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
                    li: ({children}) => <li className="text-gray-700">{children}</li>,
                    strong: ({children}) => <strong className="font-semibold text-green-800">{children}</strong>,
                    em: ({children}) => <em className="italic text-green-700">{children}</em>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Synthesized Investment Report Section */}
      {synthesis_messages.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Brain className="w-6 h-6 text-purple-600" />
            <span>🧠 Comprehensive Investment Report</span>
          </h3>
          {synthesis_messages.map((message, index) => (
            <div key={`synthesis-${index}`}
              className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 border border-purple-100 mb-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-sm font-medium text-purple-700">Unified Investment Analysis</span>
                </div>
                <button
                  onClick={() => copyToClipboard(message.content, index + 2000)}
                  className="p-2 text-purple-400 hover:text-purple-600 hover:bg-purple-100 rounded-lg transition-colors flex items-center space-x-1"
                  title="Copy analysis to clipboard"
                >
                  {copiedIndex === (index + 2000) ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-green-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span className="text-xs">Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="prose prose-lg max-w-none text-gray-800">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({children}) => <h1 className="text-2xl font-bold text-purple-800 mb-4">{children}</h1>,
                    h2: ({children}) => <h2 className="text-xl font-semibold text-purple-700 mb-3 mt-6">{children}</h2>,
                    h3: ({children}) => <h3 className="text-lg font-medium text-purple-600 mb-2 mt-4">{children}</h3>,
                    p: ({children}) => <p className="mb-3 leading-relaxed">{children}</p>,
                    ul: ({children}) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
                    ol: ({children}) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
                    li: ({children}) => <li className="text-gray-700">{children}</li>,
                    strong: ({children}) => <strong className="font-semibold text-purple-800">{children}</strong>,
                    em: ({children}) => <em className="italic text-purple-700">{children}</em>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sources Section */}
      {uniqueSources.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>Research Sources ({uniqueSources.length})</span>
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {uniqueSources.map((source, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">{source.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{source.source}</p>
                    {source.relevance_score !== undefined && (
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-gray-600">
                          Relevance: {(source.relevance_score * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </div>
                  <a 
                    href={source.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm ml-4"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Read</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Research Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{research_messages.length + financial_messages.length + synthesis_messages.length}</div>
            <div className="text-sm text-gray-600">AI Analyses</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{results.iterations_completed}</div>
            <div className="text-sm text-gray-600">Iterations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{uniqueSources.length}</div>
            <div className="text-sm text-gray-600">Sources</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{results.messages.length}</div>
            <div className="text-sm text-gray-600">Total Messages</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-gray-200 text-center text-sm text-gray-500">
        <p>⚠️ This research is for informational purposes only and should not be considered as financial advice.</p>
        <p className="mt-1">Always conduct your own research and consult with financial professionals before making investment decisions.</p>
      </div>
    </div>
  )
}

export default EnhancedResearchResults
