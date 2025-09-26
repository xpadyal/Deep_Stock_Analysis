'use client'

import React, { useState } from 'react'
import { X, Save, TrendingUp, TrendingDown } from 'lucide-react'
import { AddTransactionRequest } from '@/types/portfolio'
import { addTransaction } from '@/lib/api'
import StockSelector from './StockSelector'

interface AddTransactionModalProps {
  portfolioId: number
  onClose: () => void
  onTransactionAdded: () => void
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  portfolioId,
  onClose,
  onTransactionAdded
}) => {
  const [formData, setFormData] = useState<AddTransactionRequest>({
    portfolio_id: portfolioId,
    symbol: '',
    transaction_type: 'BUY',
    quantity: 0,
    price: 0,
    fees: 0,
    transaction_date: new Date().toISOString().split('T')[0],
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedStock, setSelectedStock] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.symbol.trim()) {
      setError('Stock symbol is required')
      return
    }

    if (formData.quantity <= 0) {
      setError('Quantity must be greater than 0')
      return
    }

    if (formData.price <= 0) {
      setError('Price must be greater than 0')
      return
    }

    setLoading(true)
    setError(null)

    try {
      await addTransaction(portfolioId, formData)
      onTransactionAdded()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add transaction')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof AddTransactionRequest, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    if (error) setError(null)
  }

  const handleStockSelect = (stock: any) => {
    setSelectedStock(stock)
    setFormData(prev => ({
      ...prev,
      symbol: stock.symbol,
      price: stock.price || prev.price
    }))
  }

  const calculateTotal = () => {
    const subtotal = formData.quantity * formData.price
    const total = subtotal + (formData.fees || 0)
    return total
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Add Transaction</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Transaction Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Transaction Type</label>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => handleInputChange('transaction_type', 'BUY')}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border-2 transition-colors ${
                  formData.transaction_type === 'BUY'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Buy</span>
              </button>
              <button
                type="button"
                onClick={() => handleInputChange('transaction_type', 'SELL')}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border-2 transition-colors ${
                  formData.transaction_type === 'SELL'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <TrendingDown className="w-4 h-4" />
                <span>Sell</span>
              </button>
            </div>
          </div>

          {/* Stock Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stock Symbol</label>
            <StockSelector
              onStockSelect={handleStockSelect}
              selectedStock={selectedStock}
              placeholder="Search for stocks..."
              className="w-full"
            />
            {selectedStock && (
              <div className="mt-2 text-sm text-gray-600">
                {selectedStock.name} - Current Price: ${selectedStock.price?.toFixed(2)}
              </div>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
              Quantity
            </label>
            <input
              type="number"
              id="quantity"
              value={formData.quantity || ''}
              onChange={(e) => handleInputChange('quantity', parseFloat(e.target.value) || 0)}
              placeholder="Number of shares"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Price */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
              Price per Share
            </label>
            <input
              type="number"
              id="price"
              value={formData.price || ''}
              onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
              placeholder="Price per share"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Fees */}
          <div>
            <label htmlFor="fees" className="block text-sm font-medium text-gray-700 mb-2">
              Fees (Optional)
            </label>
            <input
              type="number"
              id="fees"
              value={formData.fees || ''}
              onChange={(e) => handleInputChange('fees', parseFloat(e.target.value) || 0)}
              placeholder="Transaction fees"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Transaction Date */}
          <div>
            <label htmlFor="transaction_date" className="block text-sm font-medium text-gray-700 mb-2">
              Transaction Date
            </label>
            <input
              type="date"
              id="transaction_date"
              value={formData.transaction_date}
              onChange={(e) => handleInputChange('transaction_date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Add any notes about this transaction..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Total Calculation */}
          {formData.quantity > 0 && formData.price > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">${(formData.quantity * formData.price).toFixed(2)}</span>
              </div>
              {(formData.fees ?? 0) > 0 && (
                <div className="flex justify-between items-center text-sm mt-1">
                  <span className="text-gray-600">Fees:</span>
                  <span className="font-medium">${(formData.fees ?? 0).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-lg font-bold mt-2 pt-2 border-t border-gray-200">
                <span>Total:</span>
                <span className={`${formData.transaction_type === 'BUY' ? 'text-red-600' : 'text-green-600'}`}>
                  ${calculateTotal().toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.symbol || formData.quantity <= 0 || formData.price <= 0}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Add Transaction</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddTransactionModal

