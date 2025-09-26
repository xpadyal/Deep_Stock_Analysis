'use client'

import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart,
  BarChart3,
  Eye,
  Edit,
  Trash2,
  Loader2
} from 'lucide-react'
import { 
  PortfolioSummary, 
  Portfolio, 
  CreatePortfolioRequest 
} from '@/types/portfolio'
import { 
  createPortfolio, 
  getPortfolios, 
  deletePortfolio 
} from '@/lib/api'
import CreatePortfolioModal from './CreatePortfolioModal'
import PortfolioDetailsModal from './PortfolioDetailsModal'

const PortfolioDashboard: React.FC = () => {
  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioSummary | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchPortfolios()
  }, [])

  const fetchPortfolios = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getPortfolios()
      setPortfolios(response.portfolios)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch portfolios')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePortfolio = async (request: CreatePortfolioRequest) => {
    try {
      await createPortfolio(request)
      await fetchPortfolios() // Refresh the list
      setShowCreateModal(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create portfolio')
    }
  }

  const handleDeletePortfolio = async (portfolioId: number) => {
    if (!confirm('Are you sure you want to delete this portfolio? This action cannot be undone.')) {
      return
    }

    try {
      await deletePortfolio(portfolioId)
      await fetchPortfolios() // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete portfolio')
    }
  }

  const handleViewDetails = (portfolio: PortfolioSummary) => {
    setSelectedPortfolio(portfolio)
    setShowDetailsModal(true)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`
  }

  const getTotalValue = () => {
    return portfolios.reduce((sum, portfolio) => sum + portfolio.total_value, 0)
  }

  const getTotalPnL = () => {
    return portfolios.reduce((sum, portfolio) => sum + portfolio.total_pnl, 0)
  }

  const getTotalPnLPercent = () => {
    const totalCost = portfolios.reduce((sum, portfolio) => sum + portfolio.total_cost, 0)
    return totalCost > 0 ? (getTotalPnL() / totalCost) * 100 : 0
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading portfolios...</span>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Portfolio Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your investment portfolios</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Portfolio</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(getTotalValue())}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total P&L</p>
              <p className={`text-2xl font-bold ${getTotalPnL() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(getTotalPnL())}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <PieChart className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Return</p>
              <p className={`text-2xl font-bold ${getTotalPnLPercent() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatPercent(getTotalPnLPercent())}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Portfolios</p>
              <p className="text-2xl font-bold text-gray-900">{portfolios.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio List */}
      {portfolios.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No portfolios yet</h3>
          <p className="text-gray-600 mb-6">Create your first portfolio to start tracking your investments</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Portfolio</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios.map((portfolio) => (
            <div key={portfolio.portfolio.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{portfolio.portfolio.name}</h3>
                    {portfolio.portfolio.description && (
                      <p className="text-sm text-gray-600 mt-1">{portfolio.portfolio.description}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewDetails(portfolio)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePortfolio(portfolio.portfolio.id!)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Portfolio"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Value</span>
                    <span className="text-lg font-semibold text-gray-900">
                      {formatCurrency(portfolio.total_value)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">P&L</span>
                    <span className={`font-semibold ${portfolio.total_pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(portfolio.total_pnl)} ({formatPercent(portfolio.total_pnl_percent)})
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Positions</span>
                    <span className="text-sm font-medium text-gray-900">
                      {portfolio.positions_count} stocks
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Day Change</span>
                    <span className={`text-sm font-medium ${portfolio.day_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(portfolio.day_change)} ({formatPercent(portfolio.day_change_percent)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-6 py-3">
                <button
                  onClick={() => handleViewDetails(portfolio)}
                  className="w-full text-center text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  View Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreatePortfolioModal
          onClose={() => setShowCreateModal(false)}
          onCreatePortfolio={handleCreatePortfolio}
        />
      )}

      {showDetailsModal && selectedPortfolio && (
        <PortfolioDetailsModal
          portfolio={selectedPortfolio}
          onClose={() => setShowDetailsModal(false)}
          onUpdate={() => fetchPortfolios()}
        />
      )}
    </div>
  )
}

export default PortfolioDashboard

