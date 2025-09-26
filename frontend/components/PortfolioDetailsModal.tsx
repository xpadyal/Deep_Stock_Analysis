'use client'

import React, { useState, useEffect } from 'react'
import { 
  X, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  PieChart,
  BarChart3,
  Loader2,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import { 
  PortfolioSummary, 
  PortfolioDetails, 
  PositionWithMetrics,
  Transaction 
} from '@/types/portfolio'
import { getPortfolioDetails } from '@/lib/api'
import AddTransactionModal from './AddTransactionModal'

interface PortfolioDetailsModalProps {
  portfolio: PortfolioSummary
  onClose: () => void
  onUpdate: () => void
}

const PortfolioDetailsModal: React.FC<PortfolioDetailsModalProps> = ({
  portfolio,
  onClose,
  onUpdate
}) => {
  const [details, setDetails] = useState<PortfolioDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddTransaction, setShowAddTransaction] = useState(false)
  const [activeTab, setActiveTab] = useState<'positions' | 'transactions' | 'performance'>('positions')

  useEffect(() => {
    fetchPortfolioDetails()
  }, [portfolio.portfolio.id])

  const fetchPortfolioDetails = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getPortfolioDetails(portfolio.portfolio.id!)
      setDetails(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch portfolio details')
    } finally {
      setLoading(false)
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const handleTransactionAdded = () => {
    setShowAddTransaction(false)
    fetchPortfolioDetails()
    onUpdate()
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Loading portfolio details...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{portfolio.portfolio.name}</h2>
            {portfolio.portfolio.description && (
              <p className="text-gray-600 mt-1">{portfolio.portfolio.description}</p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowAddTransaction(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Transaction</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-3">
            {error}
          </div>
        )}

        {details && (
          <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
            {/* Summary Cards */}
            <div className="p-6 border-b border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-blue-600">Total Value</p>
                      <p className="text-lg font-bold text-blue-900">{formatCurrency(details.performance.total_value)}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-green-600">Total P&L</p>
                      <p className="text-lg font-bold text-green-900">
                        {formatCurrency(details.performance.total_pnl)} ({formatPercent(details.performance.total_pnl_percent)})
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <PieChart className="w-5 h-5 text-purple-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-purple-600">Positions</p>
                      <p className="text-lg font-bold text-purple-900">{details.positions.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <BarChart3 className="w-5 h-5 text-orange-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-orange-600">Day Change</p>
                      <p className={`text-lg font-bold ${details.performance.day_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(details.performance.day_change)} ({formatPercent(details.performance.day_change_percent)})
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: 'positions', label: 'Positions', count: details.positions.length },
                  { id: 'transactions', label: 'Transactions', count: details.recent_transactions.length },
                  { id: 'performance', label: 'Performance', count: null }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.label} {tab.count !== null && `(${tab.count})`}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'positions' && (
                <div className="space-y-4">
                  {details.positions.length === 0 ? (
                    <div className="text-center py-8">
                      <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No positions yet</h3>
                      <p className="text-gray-600 mb-4">Add your first transaction to start building your portfolio</p>
                      <button
                        onClick={() => setShowAddTransaction(true)}
                        className="btn-primary flex items-center space-x-2 mx-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Transaction</span>
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symbol</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">P&L</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Allocation</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {details.positions.map((positionWithMetrics) => {
                            const position = positionWithMetrics.position
                            const isPositive = (position.unrealized_pnl || 0) >= 0
                            
                            return (
                              <tr key={position.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{position.symbol}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {position.quantity.toFixed(2)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {formatCurrency(position.average_price)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {position.current_price ? formatCurrency(position.current_price) : 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {position.total_value ? formatCurrency(position.total_value) : 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    {isPositive ? (
                                      <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                                    ) : (
                                      <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
                                    )}
                                    <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                      {position.unrealized_pnl ? formatCurrency(position.unrealized_pnl) : 'N/A'}
                                      {position.unrealized_pnl_percent && (
                                        <span className="ml-1">
                                          ({formatPercent(position.unrealized_pnl_percent)})
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {positionWithMetrics.allocation_percent.toFixed(1)}%
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'transactions' && (
                <div className="space-y-4">
                  {details.recent_transactions.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
                      <p className="text-gray-600 mb-4">Add your first transaction to start building your portfolio</p>
                      <button
                        onClick={() => setShowAddTransaction(true)}
                        className="btn-primary flex items-center space-x-2 mx-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Transaction</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {details.recent_transactions.map((transaction) => (
                        <div key={transaction.id} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                transaction.transaction_type === 'BUY' 
                                  ? 'bg-green-100 text-green-600' 
                                  : 'bg-red-100 text-red-600'
                              }`}>
                                {transaction.transaction_type === 'BUY' ? (
                                  <TrendingUp className="w-4 h-4" />
                                ) : (
                                  <TrendingDown className="w-4 h-4" />
                                )}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="font-medium text-gray-900">{transaction.symbol}</span>
                                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                    transaction.transaction_type === 'BUY'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {transaction.transaction_type}
                                  </span>
                                </div>
                                <div className="text-sm text-gray-600">
                                  {transaction.quantity} shares @ {formatCurrency(transaction.price)}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium text-gray-900">
                                {formatCurrency(transaction.total_amount)}
                              </div>
                              <div className="text-sm text-gray-600">
                                {formatDate(transaction.transaction_date)}
                              </div>
                            </div>
                          </div>
                          {transaction.notes && (
                            <div className="mt-2 text-sm text-gray-600 italic">
                              "{transaction.notes}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'performance' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-blue-600">Week Change</div>
                      <div className={`text-lg font-bold ${details.performance.week_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(details.performance.week_change)} ({formatPercent(details.performance.week_change_percent)})
                      </div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-purple-600">Month Change</div>
                      <div className={`text-lg font-bold ${details.performance.month_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(details.performance.month_change)} ({formatPercent(details.performance.month_change_percent)})
                      </div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-green-600">Year Change</div>
                      <div className={`text-lg font-bold ${details.performance.year_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(details.performance.year_change)} ({formatPercent(details.performance.year_change_percent)})
                      </div>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-orange-600">Total Cost</div>
                      <div className="text-lg font-bold text-orange-900">
                        {formatCurrency(details.performance.total_cost)}
                      </div>
                    </div>
                  </div>

                  {details.analytics && (
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Analytics</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <div className="text-sm font-medium text-gray-600">Diversification Ratio</div>
                          <div className="text-lg font-bold text-gray-900">
                            {details.analytics.diversification_ratio?.toFixed(2) || 'N/A'}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-600">Sectors</div>
                          <div className="text-lg font-bold text-gray-900">
                            {Object.keys(details.analytics.sector_allocation).length}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-600">Top Sector</div>
                          <div className="text-lg font-bold text-gray-900">
                            {Object.entries(details.analytics.sector_allocation)
                              .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Add Transaction Modal */}
        {showAddTransaction && (
          <AddTransactionModal
            portfolioId={portfolio.portfolio.id!}
            onClose={() => setShowAddTransaction(false)}
            onTransactionAdded={handleTransactionAdded}
          />
        )}
      </div>
    </div>
  )
}

export default PortfolioDetailsModal

