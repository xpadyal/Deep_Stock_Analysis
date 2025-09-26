'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { 
  TrendingUp, 
  ExternalLink, 
  Copy, 
  CheckCircle,
  Link,
  Star,
  Calendar,
  FileText,
  BarChart3,
  Brain,
  DollarSign,
  BarChart,
  Users,
  TrendingDown
} from 'lucide-react'
import { ResearchResponse, MessageResponse, SourceInfo } from '@/types/api'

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

  const formatAIContent = (content: string) => {
    // Enhanced formatting for AI analysis content with rich UI
    const lines = content.split('\n')
    const formattedElements: any[] = []
    let currentSection = null
    let currentContent: string[] = []
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      
      // Detect section headers
      if (line.startsWith('**') && line.endsWith('**')) {
        // Save previous section if exists
        if (currentSection && currentContent.length > 0) {
          formattedElements.push(renderSection(currentSection, currentContent.join('\n')))
        }
        
        // Start new section
        currentSection = line.replace(/\*\*/g, '')
        currentContent = []
      } else if (line.length > 0) {
        currentContent.push(line)
      }
    }
    
    // Add final section
    if (currentSection && currentContent.length > 0) {
      formattedElements.push(renderSection(currentSection, currentContent.join('\n')))
    }
    
    // If no sections detected, treat entire content as one section
    if (formattedElements.length === 0) {
      formattedElements.push(renderSection('Analysis Overview', content))
    }
    
    return <div className="space-y-6">{formattedElements}</div>
  }

  const renderSection = (title: string, content: string) => {
    const sectionType = getSectionType(title)
    
    return (
      <div key={title} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        {/* Section Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              {getSectionIcon(title)}
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          </div>
        </div>
        
        {/* Section Content */}
        <div className="p-6">
          {renderSectionContent(sectionType, content)}
        </div>
      </div>
    )
  }

  const getSectionType = (title: string) => {
    const lowerTitle = title.toLowerCase()
    if (lowerTitle.includes('summary')) return 'executive_summary'
    if (lowerTitle.includes('findings')) return 'key_findings'
    if (lowerTitle.includes('detailed analysis') || lowerTitle.includes('analysis by category')) return 'detailed_analysis'
    if (lowerTitle.includes('stock performance') || lowerTitle.includes('price movements')) return 'performance_metrics'
    if (lowerTitle.includes('recent news') || lowerTitle.includes('events impact')) return 'recent_news'
    if (lowerTitle.includes('risk assessment') || lowerTitle.includes('risk factors')) return 'risk_assessment'
    if (lowerTitle.includes('investment implications') || lowerTitle.includes('investment recommendation')) return 'investment_implications'
    if (lowerTitle.includes('conclusion') || lowerTitle.includes('final thoughts')) return 'conclusion'
    return 'default'
  }

  const renderSectionContent = (sectionType: string, content: string) => {
    switch (sectionType) {
      case 'executive_summary':
        return <ExecutiveSummary content={content} />
      case 'key_findings':
        return <KeyFindings content={content} />
      case 'detailed_analysis':
        return <DetailedAnalysis content={content} />
      case 'performance_metrics':
        return <PerformanceMetrics content={content} />
      case 'recent_news':
        return <RecentNews content={content} />
      case 'risk_assessment':
        return <RiskAssessment content={content} />
      case 'investment_implications':
        return <InvestmentImplications content={content} />
      case 'conclusion':
        return <Conclusion content={content} />
      default:
        return <DefaultSection content={content} />
    }
  }

  const getSectionIcon = (title: string) => {
    const lowerTitle = title.toLowerCase()
    if (lowerTitle.includes('summary')) return <FileText className="w-4 h-4 text-blue-600" />
    if (lowerTitle.includes('findings')) return <CheckCircle className="w-4 h-4 text-green-600" />
    if (lowerTitle.includes('analysis') || lowerTitle.includes('performance')) return <BarChart3 className="w-4 h-4 text-purple-600" />
    if (lowerTitle.includes('news')) return <Calendar className="w-4 h-4 text-orange-600" />
    if (lowerTitle.includes('risk')) return <TrendingUp className="w-4 h-4 text-red-600" />
    if (lowerTitle.includes('investment')) return <Star className="w-4 h-4 text-yellow-600" />
    if (lowerTitle.includes('conclusion')) return <CheckCircle className="w-4 h-4 text-indigo-600" />
    return <FileText className="w-4 h-4 text-gray-600" />
  }

  // Specialized section components for different content types
  const ExecutiveSummary = ({ content }: { content: string }) => (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
      <div className="flex items-start space-x-3">
        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-white text-xs font-bold">ES</span>
        </div>
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-800 leading-relaxed font-medium">
            {cleanContent(content)}
          </p>
        </div>
      </div>
    </div>
  )

  const KeyFindings = ({ content }: { content: string }) => {
    const points = parseBulletPoints(content)
    return (
      <div className="space-y-3">
        {points.length > 0 ? points.map((point, index) => (
          <div key={index} className="flex items-start space-x-3 bg-green-50 rounded-lg p-4 border border-green-200">
            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-gray-800 leading-relaxed text-sm">
                {point}
              </p>
            </div>
          </div>
        )) : (
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <p className="text-gray-800 leading-relaxed">
              {cleanContent(content)}
            </p>
          </div>
        )}
      </div>
    )
  }

  const DetailedAnalysis = ({ content }: { content: string }) => {
    const subsections = parseSubsections(content)
    return (
      <div className="space-y-6">
        {subsections.map((subsection, index) => (
          <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              <span>{subsection.title}</span>
            </h4>
            <div className="space-y-3">
              {parseBulletPoints(subsection.content).length > 0 ? 
                parseBulletPoints(subsection.content).map((point, pointIndex) => (
                  <div key={pointIndex} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-700 leading-relaxed text-sm">{point}</p>
                  </div>
                )) : (
                  <p className="text-gray-700 leading-relaxed">{cleanContent(subsection.content)}</p>
                )
              }
            </div>
          </div>
        ))}
      </div>
    )
  }

  const PerformanceMetrics = ({ content }: { content: string }) => {
    const metrics = extractMetrics(content)
    const points = parseBulletPoints(content)
    
    return (
      <div className="space-y-4">
        {metrics.length > 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.map((metric, index) => (
              <div key={index} className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.label}</p>
                    <p className="text-xl font-bold text-purple-700">{metric.value}</p>
                  </div>
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {points.length > 0 ? points.map((point, index) => (
              <div key={index} className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <p className="text-gray-800 leading-relaxed">{point}</p>
              </div>
            )) : (
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <p className="text-gray-800 leading-relaxed">{cleanContent(content)}</p>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const RecentNews = ({ content }: { content: string }) => {
    const points = parseBulletPoints(content)
    return (
      <div className="space-y-4">
        {points.length > 0 ? points.map((newsItem, index) => (
          <div key={index} className="bg-orange-50 rounded-lg p-4 border border-orange-200 hover:border-orange-300 transition-colors">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Calendar className="w-3 h-3 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-gray-800 leading-relaxed text-sm">
                  {newsItem}
                </p>
              </div>
            </div>
          </div>
        )) : (
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
            <p className="text-gray-800 leading-relaxed">
              {cleanContent(content)}
            </p>
          </div>
        )}
      </div>
    )
  }

  const RiskAssessment = ({ content }: { content: string }) => {
    const points = parseBulletPoints(content)
    return (
      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
        <div className="flex items-start space-x-3">
          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <TrendingUp className="w-3 h-3 text-white" />
          </div>
          <div className="flex-1">
            <div className="space-y-2">
              {points.length > 0 ? points.map((risk, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-800 leading-relaxed">{risk}</p>
                </div>
              )) : (
                <p className="text-gray-800 leading-relaxed">{cleanContent(content)}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const InvestmentImplications = ({ content }: { content: string }) => {
    const points = parseBulletPoints(content)
    return (
      <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
        <div className="flex items-start space-x-3">
          <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <Star className="w-3 h-3 text-white" />
          </div>
          <div className="flex-1">
            <div className="space-y-3">
              {points.length > 0 ? points.map((implication, index) => (
                <div key={index} className="bg-white rounded-lg p-3 border border-yellow-200">
                  <p className="text-gray-800 leading-relaxed font-medium">
                    {implication}
                  </p>
                </div>
              )) : (
                <div className="bg-white rounded-lg p-3 border border-yellow-200">
                  <p className="text-gray-800 leading-relaxed font-medium">
                    {cleanContent(content)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const Conclusion = ({ content }: { content: string }) => (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 border border-indigo-200">
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
          <CheckCircle className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-indigo-900 mb-2">Key Takeaways</h4>
          <p className="text-gray-800 leading-relaxed">
            {cleanContent(content)}
          </p>
        </div>
      </div>
    </div>
  )

  const DefaultSection = ({ content }: { content: string }) => (
    <div className="prose prose-sm max-w-none">
      <div className="space-y-3">
        {parseBulletPoints(content).length > 0 ? parseBulletPoints(content).map((point, index) => (
          <div key={index} className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-gray-700 leading-relaxed">{point}</p>
          </div>
        )) : (
          <p className="text-gray-700 leading-relaxed">{cleanContent(content)}</p>
        )}
      </div>
    </div>
  )

  // Helper functions
  const cleanContent = (content: string) => {
    return content
      .replace(/^\*\*(.*?)\*\*:?\s*/, '$1') // Convert **header**: to just header
      .replace(/^[-•*]\s*/, '') // Remove bullet point markers including *
      .replace(/^\d+\.\s*/, '') // Remove numbered list markers
      .replace(/\([^)]*\)$/, '') // Remove trailing source citations like (Yahoo Finance AI)
      .trim()
  }

  const parseBulletPoints = (content: string) => {
    return content
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && (
        line.startsWith('-') || 
        line.startsWith('•') || 
        line.startsWith('*') ||
        /^\d+\.\s*\*\*(.*?)\*\*:?\s*(.*)$/.test(line) ||
        /^\*\*(.*?)\*\*:?\s*(.*)$/.test(line)
      ))
      .map(line => {
        // Handle numbered list with bold headers
        const numberedBoldMatch = line.match(/^\d+\.\s*\*\*(.*?)\*\*:?\s*(.*)$/)
        if (numberedBoldMatch) {
          return `${numberedBoldMatch[1]}: ${numberedBoldMatch[2]}`
        }
        // Handle regular bold headers
        const boldHeaderMatch = line.match(/^\*\*(.*?)\*\*:?\s*(.*)$/)
        if (boldHeaderMatch) {
          return `${boldHeaderMatch[1]}: ${boldHeaderMatch[2]}`
        }
        // Handle regular bullet points (including *)
        return cleanContent(line)
      })
  }

  const parseSubsections = (content: string) => {
    const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    const subsections: any[] = []
    let currentSubsection = null
    let currentContent: string[] = []

    for (const line of lines) {
      // Detect numbered list items with bold headers (e.g., "1. **Stock Performance:**")
      const numberedBoldMatch = line.match(/^\d+\.\s*\*\*(.*?)\*\*:?\s*(.*)$/)
      // Detect regular bold headers (e.g., "**Stock Performance:**")
      const boldHeaderMatch = line.match(/^\*\*(.*?)\*\*:?\s*(.*)$/)
      // Detect ### headers
      const headerMatch = line.startsWith('###')
      
      if (numberedBoldMatch) {
        // Save previous subsection
        if (currentSubsection) {
          subsections.push({
            title: currentSubsection,
            content: currentContent.join('\n')
          })
        }
        // Start new subsection
        currentSubsection = numberedBoldMatch[1].trim()
        currentContent = [numberedBoldMatch[2].trim()].filter(c => c.length > 0)
      } else if (boldHeaderMatch) {
        // Save previous subsection
        if (currentSubsection) {
          subsections.push({
            title: currentSubsection,
            content: currentContent.join('\n')
          })
        }
        // Start new subsection
        currentSubsection = boldHeaderMatch[1].trim()
        currentContent = [boldHeaderMatch[2].trim()].filter(c => c.length > 0)
      } else if (headerMatch) {
        // Save previous subsection
        if (currentSubsection) {
          subsections.push({
            title: currentSubsection,
            content: currentContent.join('\n')
          })
        }
        // Start new subsection
        currentSubsection = line.replace(/^###\s*/, '').replace(/:$/, '')
        currentContent = []
      } else if (currentSubsection) {
        currentContent.push(line)
      } else {
        currentContent.push(line)
      }
    }

    // Add final subsection
    if (currentSubsection) {
      subsections.push({
        title: currentSubsection,
        content: currentContent.join('\n')
      })
    }

    return subsections.length > 0 ? subsections : [{ title: 'Analysis', content }]
  }

  const extractMetrics = (content: string) => {
    const metrics: any[] = []
    const lines = content.split('\n')
    
    for (const line of lines) {
      const trimmed = line.trim()
      
      // Look for price patterns
      if (trimmed.includes('$') && (trimmed.includes('price') || trimmed.includes('target'))) {
        const priceMatch = trimmed.match(/\$[\d,]+\.?\d*/)
        if (priceMatch) {
          metrics.push({
            label: trimmed.split(':')[0]?.replace(/^\*\*|\*\*$/g, '') || 'Price',
            value: priceMatch[0]
          })
        }
      }
      
      // Look for percentage patterns
      if (trimmed.includes('%') && (trimmed.includes('growth') || trimmed.includes('change'))) {
        const percentMatch = trimmed.match(/-?\d+\.?\d*%/)
        if (percentMatch) {
          metrics.push({
            label: trimmed.split(':')[0]?.replace(/^\*\*|\*\*$/g, '') || 'Change',
            value: percentMatch[0]
          })
        }
      }
    }
    
    return metrics.length > 0 ? metrics : [{ label: 'Analysis', value: 'Available' }]
  }

  const SourcesList = ({ sources }: { sources: SourceInfo[] }) => {
    if (!sources || sources.length === 0) return null

    return (
      <div className="mt-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
        <h5 className="text-sm font-semibold text-blue-900 mb-3 flex items-center space-x-2">
          <Link className="w-4 h-4" />
          <span>Research Sources ({sources.length})</span>
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sources.map((source, index) => (
            <div key={index} className="bg-white rounded-lg p-3 border border-blue-200 hover:border-blue-300 transition-colors">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <Star className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 line-clamp-2"
                    >
                      {source.title}
                    </a>
                    <ExternalLink className="w-3 h-3 text-blue-400" />
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs text-gray-600">{source.source}</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-600">
                      Relevance: {(source.relevance_score * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Get all sources from all messages
  const allSources = results.messages
    .filter(msg => msg.sources)
    .flatMap(msg => msg.sources!)
    .filter((source, index, self) => 
      index === self.findIndex(s => s.url === source.url)
    ) // Remove duplicates

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Research Analysis</h2>
            <p className="text-blue-100">{results.topic}</p>
            <div className="flex items-center space-x-4 mt-3">
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-green-300" />
                <span className="text-sm text-blue-100">Status: {results.status}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4 text-blue-300" />
                <span className="text-sm text-blue-100">
                  {results.iterations_completed} iteration{results.iterations_completed !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-white/20 rounded-lg px-3 py-2">
              <div className="text-sm text-blue-100">Analysis Complete</div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Analysis Messages */}
      {aiMessages.length > 0 ? (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <span>AI Research Insights</span>
          </h3>

          {aiMessages.map((message: MessageResponse, index: number) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">AI Analysis</h4>
                      {message.timestamp && (
                        <p className="text-xs text-gray-500">
                          {new Date(message.timestamp).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(message.content, index)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Copy analysis to clipboard"
                  >
                    {copiedIndex === index ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="prose max-w-none">
                  <div className="text-gray-700 leading-relaxed">
                    {formatAIContent(message.content)}
                  </div>
                </div>
                
                {/* Sources are displayed in the summary section at the bottom */}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-yellow-600" />
            <div>
              <h3 className="text-lg font-semibold text-yellow-800">No AI Analysis Found</h3>
              <p className="text-yellow-700 mt-1">
                The research completed but no AI analysis was generated. This might be due to an error in the analysis process.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* All Sources Summary */}
      {allSources.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>Research Sources Summary</span>
          </h3>
          <SourcesList sources={allSources} />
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
            <div className="text-2xl font-bold text-purple-600">{allSources.length}</div>
            <div className="text-sm text-gray-600">Sources</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{results.messages.length}</div>
            <div className="text-sm text-gray-600">Total Messages</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnhancedResearchResults
