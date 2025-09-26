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
  Star
} from 'lucide-react'
import { ResearchResponse, SourceInfo } from '@/types/api'

interface EnhancedResearchResultsProps {
  results: ResearchResponse
}

const EnhancedResearchResults: React.FC<EnhancedResearchResultsProps> = ({ results }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Extract only AI messages for the main display
  const aiMessages = results.messages.filter(msg => 
    msg.type.toLowerCase().includes('ai') && msg.content.trim().length > 50
  )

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
      {aiMessages.map((message, index) => (
        <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Message Header */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Brain className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Enhanced AI Research Analysis
                </h3>
              </div>
              <button
                onClick={() => copyToClipboard(message.content, index)}
                className="flex items-center space-x-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm"
              >
                {copiedIndex === index ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-green-600">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-gray-600" />
                    <span className="text-gray-600">Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Message Content - Enhanced Markdown Rendering */}
          <div className="p-6">
            <div className="prose prose-lg max-w-none">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  // Custom styling for different heading levels
                  h1: ({children}) => (
                    <h1 className="text-3xl font-bold text-gray-900 mt-8 mb-4 pb-2 border-b-2 border-indigo-200">
                      {children}
                    </h1>
                  ),
                  h2: ({children}) => (
                    <h2 className="text-2xl font-semibold text-gray-800 mt-6 mb-3 flex items-center">
                      <span className="w-2 h-6 bg-indigo-500 mr-3 rounded"></span>
                      {children}
                    </h2>
                  ),
                  h3: ({children}) => (
                    <h3 className="text-xl font-medium text-gray-700 mt-5 mb-2">
                      {children}
                    </h3>
                  ),
                  h4: ({children}) => (
                    <h4 className="text-lg font-medium text-gray-600 mt-4 mb-2">
                      {children}
                    </h4>
                  ),
                  // Style paragraphs
                  p: ({children}) => (
                    <p className="text-gray-700 leading-relaxed mb-4">
                      {children}
                    </p>
                  ),
                  // Style lists
                  ul: ({children}) => (
                    <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
                      {children}
                    </ul>
                  ),
                  ol: ({children}) => (
                    <ol className="list-decimal list-inside space-y-2 mb-4 ml-4">
                      {children}
                    </ol>
                  ),
                  li: ({children}) => (
                    <li className="text-gray-700 leading-relaxed">
                      {children}
                    </li>
                  ),
                  // Style blockquotes
                  blockquote: ({children}) => (
                    <blockquote className="border-l-4 border-indigo-300 pl-4 italic text-gray-600 my-4 bg-gray-50 py-2">
                      {children}
                    </blockquote>
                  ),
                  // Style code
                  code: ({children}) => (
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono text-gray-800">
                      {children}
                    </code>
                  ),
                  // Style tables
                  table: ({children}) => (
                    <div className="overflow-x-auto mb-4">
                      <table className="min-w-full border border-gray-300 rounded-lg">
                        {children}
                      </table>
                    </div>
                  ),
                  th: ({children}) => (
                    <th className="px-4 py-2 bg-gray-100 border-b border-gray-300 text-left font-semibold text-gray-700">
                      {children}
                    </th>
                  ),
                  td: ({children}) => (
                    <td className="px-4 py-2 border-b border-gray-200 text-gray-700">
                      {children}
                    </td>
                  ),
                  // Style strong/bold text
                  strong: ({children}) => (
                    <strong className="font-semibold text-gray-900">
                      {children}
                    </strong>
                  ),
                  // Style emphasized text
                  em: ({children}) => (
                    <em className="italic text-gray-700">
                      {children}
                    </em>
                  )
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      ))}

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
            <div className="text-2xl font-bold text-blue-600">{aiMessages.length}</div>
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
