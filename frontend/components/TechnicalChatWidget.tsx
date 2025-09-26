import React, { useState, useRef, useEffect } from 'react'
import { Send, MessageSquare, X, Loader2 } from 'lucide-react'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface TechnicalChatWidgetProps {
  symbol?: string
}

const TechnicalChatWidget: React.FC<TechnicalChatWidgetProps> = ({ symbol }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [showTooltip, setShowTooltip] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Hide tooltip after 5 seconds, show again every 15 seconds to grab attention
  useEffect(() => {
    if (isOpen || !symbol) return

    // Initial tooltip display
    const hideTimer = setTimeout(() => {
      setShowTooltip(false)
    }, 5000)

    // Show tooltip again every 15 seconds
    const showTimer = setInterval(() => {
      setShowTooltip(true)
      setTimeout(() => setShowTooltip(false), 3000)
    }, 15000)

    return () => {
      clearTimeout(hideTimer)
      clearInterval(showTimer)
    }
  }, [isOpen, symbol])

  const sendMessage = async () => {
    if (!input.trim()) return

    const userMsg: ChatMessage = { role: 'user', content: input.trim() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const res = await fetch(`${API_BASE_URL}/technical-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbol,
          message: userMsg.content,
        }),
      })

      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`)
      }

      const data = await res.json()
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: data.reply || 'Sorry, no answer available.',
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch (err) {
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: err instanceof Error ? err.message : 'An error occurred.',
      }
      setMessages((prev) => [...prev, assistantMsg])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!symbol) {
    return null // do not render if no stock selected
  }

  return (
    <>
      {/* Floating button with animation */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          {/* Tooltip */}
          {showTooltip && (
            <div className="absolute bottom-16 right-0 mb-2 animate-bounce">
              <div className="bg-gray-900 text-white text-sm px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                <div className="flex items-center space-x-2">
                  <span className="animate-pulse">👋</span>
                  <span>Click me to chat about {symbol}!</span>
                </div>
                {/* Arrow pointing down */}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2">
                  <div className="border-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
          )}
          
          {/* Chat button with wave animation */}
          <button
            onClick={() => {
              setIsOpen(true)
              setShowTooltip(false)
            }}
            className="group relative p-4 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-300 transform transition-all duration-300 hover:scale-110 animate-pulse"
            aria-label="Open AI chat"
          >
            {/* Ripple effect */}
            <div className="absolute inset-0 rounded-full bg-blue-400 opacity-30 animate-ping"></div>
            
            {/* Wave hand animation */}
            <div className="relative z-10">
              <MessageSquare className="w-6 h-6 transform group-hover:rotate-12 transition-transform duration-300" />
              
              {/* Hand wave emoji overlay */}
              <div className="absolute -top-1 -right-1 text-lg animate-bounce">
                <span className="inline-block transform rotate-12 animate-pulse">👋</span>
              </div>
            </div>
            
            {/* Glowing ring */}
            <div className="absolute inset-0 rounded-full border-2 border-blue-300 opacity-60 animate-pulse"></div>
          </button>
        </div>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 sm:w-[32rem] h-[70vh] max-h-[85vh] bg-white shadow-xl rounded-lg flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
            <div className="flex items-center space-x-2">
              <span className="text-lg">🤖</span>
              <span className="font-semibold">Ask AI about {symbol}</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="p-1 rounded-lg hover:bg-white/20 transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-auto px-4 py-2 space-y-2 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`whitespace-pre-line text-sm px-3 py-2 rounded-lg max-w-[85%] ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white self-end ml-auto'
                    : 'bg-white border border-gray-200 text-gray-800'
                }`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-200 px-3 py-2 bg-white">
            <div className="flex items-center gap-2">
              <input
                type="text"
                className="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ask a question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="p-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                aria-label="Send"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default TechnicalChatWidget
