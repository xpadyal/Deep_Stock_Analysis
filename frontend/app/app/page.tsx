'use client'

import { useState } from 'react'
import { Search, TrendingUp, BarChart3, Zap, CheckCircle, AlertCircle, Loader2, Activity, PieChart, Monitor } from 'lucide-react'
import ResearchForm from '@/components/ResearchForm'
import EnhancedResearchResults from '@/components/EnhancedResearchResults'
import EnhancedTechnicalAnalysis from '@/components/EnhancedTechnicalAnalysis'
import ResearchProgressIndicator from '@/components/ResearchProgressIndicator'
import PortfolioDashboard from '@/components/PortfolioDashboard'
import LiveDashboard from '@/components/LiveDashboard'
import { ResearchResponse, TechnicalAnalysisResponse } from '@/types/api'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'research' | 'technical' | 'portfolio' | 'live'>('research')
  const [researchResults, setResearchResults] = useState<ResearchResponse | null>(null)
  const [technicalResults, setTechnicalResults] = useState<TechnicalAnalysisResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleResearchComplete = (results: ResearchResponse) => {
    setResearchResults(results)
    setIsLoading(false)
    setError(null)
  }

  const handleTechnicalComplete = (results: TechnicalAnalysisResponse) => {
    setTechnicalResults(results)
  }

  const handleError = (errorMessage: string) => {
    setError(errorMessage)
    setIsLoading(false)
  }

  const handleStartLoading = () => {
    setIsLoading(true)
    setError(null)
    setResearchResults(null)
  }

  const handleLogout = async () => {
    await fetch('http://localhost:8000/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-40 backdrop-blur-sm bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Stock Research Agent
                </h1>
                <p className="text-sm text-gray-600">AI-powered market intelligence</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg border border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-green-700">Live</span>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-2">
            <nav className="flex space-x-2">
              <button
                onClick={() => setActiveTab('research')}
                className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  activeTab === 'research'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Search className="w-5 h-5" />
                <span className="hidden sm:block">News Research</span>
              </button>
              <button
                onClick={() => setActiveTab('technical')}
                className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  activeTab === 'technical'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Activity className="w-5 h-5" />
                <span className="hidden sm:block">Technical Analysis</span>
              </button>
              <button
                onClick={() => setActiveTab('portfolio')}
                className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  activeTab === 'portfolio'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <PieChart className="w-5 h-5" />
                <span className="hidden sm:block">Portfolio</span>
              </button>
              <button
                onClick={() => setActiveTab('live')}
                className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  activeTab === 'live'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Monitor className="w-5 h-5" />
                <span className="hidden sm:block">Live Prices</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'research' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Research Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <Search className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Research Stock</h2>
                </div>
                
                <ResearchForm
                  onResearchComplete={handleResearchComplete}
                  onError={handleError}
                  onStartLoading={handleStartLoading}
                  isLoading={isLoading}
                />
              </div>

              {/* Features */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">AI-Powered Features</h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Zap className="w-4 h-4 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Real-time News</p>
                      <p className="text-sm text-gray-600">Lightning-fast aggregation from trusted sources</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">AI Analysis</p>
                      <p className="text-sm text-gray-600">Deep insights with sentiment scoring</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Market Trends</p>
                      <p className="text-sm text-gray-600">Pattern recognition and predictions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Results */}
            <div className="lg:col-span-2">
              {isLoading && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
                  <div className="flex items-center justify-center space-x-3 py-8">
                    <div className="relative">
                      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    </div>
                    <span className="text-xl font-semibold text-gray-900">Researching...</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-white rounded-2xl shadow-lg border border-red-200 p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-red-800 mb-2">Research Failed</h3>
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

              {/* Progress Indicator */}
              <ResearchProgressIndicator 
                isActive={isLoading} 
                onPhaseUpdate={(phase) => {

                }}
              />

              {researchResults && !isLoading && (
                <EnhancedResearchResults results={researchResults} />
              )}

              {!researchResults && !isLoading && !error && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <TrendingUp className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">Start Your AI Research</h3>
                    <p className="text-gray-600 max-w-md mx-auto mb-6">
                      Enter a stock symbol or company name to get comprehensive AI-powered market analysis with real-time insights.
                    </p>
                    <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Real-time data</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>AI insights</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Market trends</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'technical' ? (
          <EnhancedTechnicalAnalysis onAnalysisComplete={handleTechnicalComplete} />
        ) : activeTab === 'portfolio' ? (
          <PortfolioDashboard />
        ) : (
          <LiveDashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-gray-900">Stock Research Agent</span>
            </div>
            <div className="text-center text-sm text-gray-600">
              <p>Powered by LangGraph, Groq, and Tavily • Built with Next.js</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}