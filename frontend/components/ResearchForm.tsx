'use client'

import { useState } from 'react'
import { Search, Loader2, Zap } from 'lucide-react'
import { researchStock } from '@/lib/api'
import { ResearchRequest, ResearchResponse, StockInfo } from '@/types/api'
import StockSelector from './StockSelector'

interface ResearchFormProps {
  onResearchComplete: (results: ResearchResponse) => void
  onError: (error: string) => void
  onStartLoading: () => void
  isLoading: boolean
}

export default function ResearchForm({
  onResearchComplete,
  onError,
  onStartLoading,
  isLoading
}: ResearchFormProps) {
  const [selectedStock, setSelectedStock] = useState<StockInfo | null>(null)
  const [customTopic, setCustomTopic] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Determine the topic from selected stock or custom input
    const topic = selectedStock 
      ? `${selectedStock.name} (${selectedStock.symbol})` 
      : customTopic.trim()
    
    if (!topic) {
      onError('Please select a stock or enter a custom topic to research')
      return
    }

    onStartLoading()

    try {
      const request: ResearchRequest = {
        topic: topic,
        include_streaming: false
      }

      // Handle regular research
      const results = await researchStock(request)
      onResearchComplete(results)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Research failed')
    }
  }

  const exampleStocks = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation' }
  ]

  const exampleTopics = [
    'Market trends analysis',
    'Tech sector earnings',
    'Cryptocurrency market',
    'Federal Reserve policy',
    'Economic indicators'
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Stock Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Stock or Enter Custom Topic
        </label>
        <div className="space-y-4">
          {/* Stock Selector */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">Search Popular Stocks</label>
            <StockSelector
              onStockSelect={setSelectedStock}
              selectedStock={selectedStock}
              placeholder="Search for stocks..."
              className="w-full"
            />
          </div>
          
          {/* Custom Topic Input */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">Or Enter Custom Topic</label>
            <div className="relative">
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g., market trends, sector analysis, earnings reports"
                className="input-field pr-10"
                disabled={isLoading}
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
          </div>
          
          {/* Selection Status */}
          {(selectedStock || customTopic) && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-800">Selected for research:</p>
                  <p className="text-sm text-green-700">
                    {selectedStock ? `${selectedStock.name} (${selectedStock.symbol})` : customTopic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStock(null)
                    setCustomTopic('')
                  }}
                  className="text-sm text-green-600 hover:text-green-800 underline"
                  disabled={isLoading}
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || (!selectedStock && !customTopic.trim())}
        className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Running Comprehensive Analysis...</span>
          </>
        ) : (
          <>
            <Zap className="w-4 h-4" />
            <span>Start Research</span>
          </>
        )}
      </button>

      {/* Info about analysis time */}
      <div className="text-xs text-gray-500 text-center">
        💡 Comprehensive analysis includes technical, fundamental, and synthesized insights (may take 1-2 minutes)
      </div>

      {/* Example Stocks */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Popular stocks:</p>
        <div className="flex flex-wrap gap-2">
          {exampleStocks.map((stock, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setSelectedStock({ symbol: stock.symbol, name: stock.name, price: 0, currency: 'USD', exchange: 'NASDAQ' })}
              disabled={isLoading}
              className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded-md transition-colors disabled:opacity-50"
            >
              {stock.symbol}
            </button>
          ))}
        </div>
      </div>

      {/* Example Topics */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Example topics:</p>
        <div className="flex flex-wrap gap-2">
          {exampleTopics.map((example, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCustomTopic(example)}
              disabled={isLoading}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded-md transition-colors disabled:opacity-50"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </form>
  )
}
