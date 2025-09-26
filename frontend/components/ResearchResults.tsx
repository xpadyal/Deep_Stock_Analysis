'use client'

import { useState } from 'react'
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  ExternalLink, 
  Copy, 
  ChevronDown, 
  ChevronUp,
  TrendingUp,
  BarChart3,
  FileText,
  Link,
  Star
} from 'lucide-react'
import { ResearchResponse, MessageResponse, SourceInfo } from '@/types/api'

interface ResearchResultsProps {
  results: ResearchResponse
}

export default function ResearchResults({ results }: ResearchResultsProps) {
  const [expandedMessages, setExpandedMessages] = useState<Set<number>>(new Set())
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const toggleMessage = (index: number) => {
    const newExpanded = new Set(expandedMessages)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedMessages(newExpanded)
  }

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {

    }
  }

  const getMessageIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'humanmessage':
        return <MessageSquare className="w-4 h-4 text-blue-600" />
      case 'aimessage':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'toolmessage':
        return <BarChart3 className="w-4 h-4 text-purple-600" />
      default:
        return <FileText className="w-4 h-4 text-gray-600" />
    }
  }

  const getMessageTypeLabel = (type: string) => {
    switch (type.toLowerCase()) {
      case 'humanmessage':
        return 'User Query'
      case 'aimessage':
        return 'AI Analysis'
      case 'toolmessage':
        return 'Tool Result'
      default:
        return type
    }
  }

  const formatContent = (content: string) => {
    // Simple formatting for better readability
    return content
      .split('\n')
      .map((line, index) => (
        <span key={index}>
          {line}
          {index < content.split('\n').length - 1 && <br />}
        </span>
      ))
  }

  const SourcesList = ({ sources }: { sources: SourceInfo[] }) => {
    if (!sources || sources.length === 0) return null

    return (
      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-3 flex items-center space-x-2">
          <Link className="w-4 h-4" />
          <span>Sources ({sources.length})</span>
        </h5>
        <div className="space-y-2">
          {sources.map((source, index) => (
            <div key={index} className="flex items-start space-x-3 p-2 bg-white rounded-md border border-gray-200">
              <div className="flex-shrink-0 mt-1">
                <Star className="w-4 h-4 text-warning-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary-600 hover:text-primary-700 truncate"
                  >
                    {source.title}
                  </a>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-gray-500">{source.source}</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">
                    Relevance: {(source.relevance_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{results.topic}</h2>
            <div className="flex items-center space-x-4 mt-2">
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-success-600" />
                <span className="text-sm text-gray-600">Status: {results.status}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {results.iterations_completed} iteration{results.iterations_completed !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          <div className="status-indicator status-success">
            Research Complete
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
          <MessageSquare className="w-5 h-5" />
          <span>Research Analysis</span>
        </h3>

        {results.messages.map((message: MessageResponse, index: number) => {
          const isExpanded = expandedMessages.has(index)
          const isLongContent = message.content.length > 200
          const displayContent = isExpanded || !isLongContent 
            ? message.content 
            : message.content.substring(0, 200) + '...'

          return (
            <div key={index} className="card">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  {getMessageIcon(message.type)}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">
                      {getMessageTypeLabel(message.type)}
                    </h4>
                    {message.timestamp && (
                      <p className="text-xs text-gray-500">
                        {new Date(message.timestamp).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => copyToClipboard(message.content, index)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy to clipboard"
                  >
                    {copiedIndex === index ? (
                      <CheckCircle className="w-4 h-4 text-success-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  {isLongContent && (
                    <button
                      onClick={() => toggleMessage(index)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title={isExpanded ? 'Collapse' : 'Expand'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <div className="prose prose-sm max-w-none">
                  <div className="text-gray-700 leading-relaxed">
                    {formatContent(displayContent)}
                  </div>
                </div>
              </div>

              {isLongContent && !isExpanded && (
                <div className="mt-3">
                  <button
                    onClick={() => toggleMessage(index)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Read more...
                  </button>
                </div>
              )}

              {/* Display sources if available */}
              {message.sources && <SourcesList sources={message.sources} />}
            </div>
          )
        })}
      </div>

      {/* Summary Stats */}
      <div className="card bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Research Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">{results.messages.length}</div>
            <div className="text-sm text-gray-600">Total Messages</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success-600">{results.iterations_completed}</div>
            <div className="text-sm text-gray-600">Iterations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-warning-600">
              {results.messages.filter(m => m.type.toLowerCase().includes('ai')).length}
            </div>
            <div className="text-sm text-gray-600">AI Responses</div>
          </div>
        </div>
      </div>
    </div>
  )
}
