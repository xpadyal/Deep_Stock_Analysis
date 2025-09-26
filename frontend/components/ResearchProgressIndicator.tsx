'use client'

import React, { useState, useEffect } from 'react'
import { Search, TrendingUp, DollarSign, Brain, CheckCircle, Loader2 } from 'lucide-react'

interface ResearchProgressIndicatorProps {
  isActive: boolean
  onPhaseUpdate?: (phase: string) => void
}

interface ProgressPhase {
  id: string
  title: string
  description: string
  icon: React.ComponentType<any>
  estimatedTime: string
  status: 'pending' | 'active' | 'completed'
}

const ResearchProgressIndicator: React.FC<ResearchProgressIndicatorProps> = ({ 
  isActive, 
  onPhaseUpdate 
}) => {
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0)
  const [phases, setPhases] = useState<ProgressPhase[]>([
    {
      id: 'research',
      title: 'Research & News Analysis',
      description: 'Gathering market news, technical indicators, and peer data',
      icon: Search,
      estimatedTime: '30-45s',
      status: 'pending'
    },
    {
      id: 'financial',
      title: 'Financial Analysis',
      description: 'Analyzing financial statements, ratios, and health metrics',
      icon: DollarSign,
      estimatedTime: '25-35s',
      status: 'pending'
    },
    {
      id: 'synthesis',
      title: 'AI Synthesis',
      description: 'Combining insights into comprehensive investment report',
      icon: Brain,
      estimatedTime: '15-25s',
      status: 'pending'
    }
  ])

  useEffect(() => {
    if (!isActive) {
      // Reset when not active
      setCurrentPhaseIndex(0)
      setPhases(prevPhases => 
        prevPhases.map(phase => ({ ...phase, status: 'pending' }))
      )
      return
    }

    // Start the progression when analysis begins
    const progressTimer = () => {
      // Phase 1: Research & News (0-45s)
      setTimeout(() => {
        setPhases(prev => prev.map((phase, index) => ({
          ...phase,
          status: index === 0 ? 'active' : phase.status
        })))
        setCurrentPhaseIndex(0)
        onPhaseUpdate?.('Research & News Analysis')
      }, 1000)

      // Phase 2: Financial Analysis (45-80s)
      setTimeout(() => {
        setPhases(prev => prev.map((phase, index) => ({
          ...phase,
          status: index === 0 ? 'completed' : index === 1 ? 'active' : phase.status
        })))
        setCurrentPhaseIndex(1)
        onPhaseUpdate?.('Financial Analysis')
      }, 45000)

      // Phase 3: Synthesis (80-105s)
      setTimeout(() => {
        setPhases(prev => prev.map((phase, index) => ({
          ...phase,
          status: index <= 1 ? 'completed' : index === 2 ? 'active' : phase.status
        })))
        setCurrentPhaseIndex(2)
        onPhaseUpdate?.('AI Synthesis')
      }, 80000)

      // Completion (105s+)
      setTimeout(() => {
        setPhases(prev => prev.map(phase => ({
          ...phase,
          status: 'completed'
        })))
        onPhaseUpdate?.('Analysis Complete')
      }, 105000)
    }

    progressTimer()
  }, [isActive, onPhaseUpdate])

  if (!isActive) {
    return null
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Analysis Progress</h3>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </div>
      </div>

      <div className="space-y-4">
        {phases.map((phase, index) => {
          const Icon = phase.icon
          const isActive = phase.status === 'active'
          const isCompleted = phase.status === 'completed'
          const isPending = phase.status === 'pending'

          return (
            <div key={phase.id} className="flex items-center space-x-4">
              {/* Phase Icon */}
              <div className={`
                flex items-center justify-center w-10 h-10 rounded-full transition-colors
                ${isCompleted ? 'bg-green-100 text-green-600' : 
                  isActive ? 'bg-blue-100 text-blue-600' : 
                  'bg-gray-100 text-gray-400'}
              `}>
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>

              {/* Phase Content */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className={`
                    font-medium transition-colors
                    ${isCompleted ? 'text-green-700' : 
                      isActive ? 'text-blue-700' : 
                      'text-gray-500'}
                  `}>
                    {phase.title}
                  </h4>
                  <span className="text-xs text-gray-400">
                    {phase.estimatedTime}
                  </span>
                </div>
                <p className={`
                  text-sm transition-colors
                  ${isCompleted ? 'text-green-600' : 
                    isActive ? 'text-blue-600' : 
                    'text-gray-400'}
                `}>
                  {phase.description}
                </p>
              </div>

              {/* Status Indicator */}
              <div className={`
                w-2 h-8 rounded-full transition-colors
                ${isCompleted ? 'bg-green-500' : 
                  isActive ? 'bg-blue-500' : 
                  'bg-gray-200'}
              `} />
            </div>
          )
        })}
      </div>

      {/* Progress Bar */}
      <div className="mt-6">
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          <span>Progress</span>
          <span>{Math.round(((currentPhaseIndex + 1) / phases.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-1000"
            style={{ 
              width: `${((currentPhaseIndex + 1) / phases.length) * 100}%` 
            }}
          />
        </div>
      </div>

      {/* Current Phase Detail */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-blue-700">
            Currently: {phases[currentPhaseIndex]?.title || 'Initializing...'}
          </span>
        </div>
        <p className="text-xs text-blue-600 mt-1">
          {phases[currentPhaseIndex]?.description || 'Preparing analysis...'}
        </p>
      </div>
    </div>
  )
}

export default ResearchProgressIndicator
