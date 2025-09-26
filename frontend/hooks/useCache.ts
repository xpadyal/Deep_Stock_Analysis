/**
 * Client-side caching hook for React components
 * Implements intelligent caching with TTL support to reduce redundant API calls
 */

import { useState, useCallback, useRef, useEffect } from 'react'

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiresAt: number
}

interface CacheConfig {
  ttl: number // Time to live in milliseconds
  maxSize?: number // Maximum number of entries (LRU eviction)
  staleWhileRevalidate?: boolean // Return stale data while fetching fresh data
}

class ClientCache {
  private cache = new Map<string, CacheEntry<any>>()
  private maxSize: number
  
  constructor(maxSize = 100) {
    this.maxSize = maxSize
  }
  
  set<T>(key: string, data: T, ttl: number): void {
    const now = Date.now()
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      expiresAt: now + ttl
    }
    
    // LRU eviction: if at max size, remove oldest entry
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value as string
      if (oldestKey) {
        this.cache.delete(oldestKey)
      }
    }
    
    this.cache.set(key, entry)
  }
  
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    
    const now = Date.now()
    if (now > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data as T
  }
  
  isStale(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false
    
    return Date.now() > entry.expiresAt
  }
  
  getStale<T>(key: string): T | null {
    const entry = this.cache.get(key)
    return entry ? entry.data as T : null
  }
  
  clear(): void {
    this.cache.clear()
  }
  
  delete(key: string): boolean {
    return this.cache.delete(key)
  }
  
  size(): number {
    return this.cache.size
  }
  
  stats() {
    const now = Date.now()
    let activeEntries = 0
    let staleEntries = 0
    
    this.cache.forEach((entry) => {
      if (now <= entry.expiresAt) {
        activeEntries++
      } else {
        staleEntries++
      }
    })
    
    return {
      total: this.cache.size,
      active: activeEntries,
      stale: staleEntries,
      maxSize: this.maxSize
    }
  }
}

// Global cache instance
const globalCache = new ClientCache(200)

// Default cache configurations for different data types
const DEFAULT_CACHE_CONFIGS: Record<string, CacheConfig> = {
  popularStocks: { ttl: 5 * 60 * 1000 }, // 5 minutes
  chartData: { ttl: 5 * 60 * 1000 }, // 5 minutes
  stockSearch: { ttl: 10 * 60 * 1000 }, // 10 minutes
  livePrice: { ttl: 30 * 1000, staleWhileRevalidate: true }, // 30 seconds with SWR
  technicalAnalysis: { ttl: 15 * 60 * 1000 }, // 15 minutes
  marketSummary: { ttl: 3 * 60 * 1000 }, // 3 minutes
}

/**
 * Custom hook for caching API responses
 * 
 * @param key - Unique cache key
 * @param fetcher - Function that returns a Promise with the data
 * @param config - Cache configuration
 * @returns Object with data, loading state, error, and refresh function
 */
export function useCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  config?: Partial<CacheConfig>
) {
  const fullConfig = { ...DEFAULT_CACHE_CONFIGS.popularStocks, ...config }
  
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  
  const isFirstLoad = useRef(true)
  const abortControllerRef = useRef<AbortController | null>(null)
  
  const executeRequest = useCallback(async (forceRefresh = false) => {
    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      const cachedData = globalCache.get<T>(key)
      if (cachedData) {
        console.log(`📋 Cache HIT for ${key}`)
        setData(cachedData)
        setError(null)
        setLastUpdated(new Date())
        
        // If not using stale-while-revalidate, return early
        if (!fullConfig.staleWhileRevalidate) {
          return cachedData
        }
      } else if (fullConfig.staleWhileRevalidate) {
        // Check for stale data
        const staleData = globalCache.getStale<T>(key)
        if (staleData) {
          console.log(`📋 Cache STALE for ${key} - serving stale data while revalidating`)
          setData(staleData)
        }
      }
    }
    
    console.log(`🔄 Cache MISS for ${key} - fetching fresh data`)
    setLoading(true)
    setError(null)
    
    // Create new abort controller
    abortControllerRef.current = new AbortController()
    
    try {
      const freshData = await fetcher()
      
      // Store in cache
      globalCache.set(key, freshData, fullConfig.ttl)
      
      setData(freshData)
      setLastUpdated(new Date())
      
      return freshData
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error')
      console.error(`❌ Cache fetch failed for ${key}:`, error)
      
      // If we have stale data and the error isn't an abort, use stale data
      if (error.name !== 'AbortError') {
        const staleData = globalCache.getStale<T>(key)
        if (staleData) {
          console.log(`📋 Using stale data for ${key} due to fetch error`)
          setData(staleData)
        } else {
          setError(error)
        }
      }
    } finally {
      setLoading(false)
      abortControllerRef.current = null
    }
  }, [key, fetcher, fullConfig.ttl, fullConfig.staleWhileRevalidate])
  
  // Initial load
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false
      executeRequest()
    }
  }, [executeRequest])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])
  
  const refresh = useCallback(() => {
    return executeRequest(true)
  }, [executeRequest])
  
  const invalidate = useCallback(() => {
    globalCache.delete(key)
  }, [key])
  
  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    invalidate,
    isFromCache: data !== null && !loading
  }
}

/**
 * Hook for caching popular stocks
 */
export function useCachedPopularStocks(fetcher: () => Promise<any>) {
  return useCache('popular_stocks', fetcher, DEFAULT_CACHE_CONFIGS.popularStocks)
}

/**
 * Hook for caching chart data
 */
export function useCachedChartData(symbol: string, period: string, fetcher: () => Promise<any>) {
  return useCache(`chart_data_${symbol}_${period}`, fetcher, DEFAULT_CACHE_CONFIGS.chartData)
}

/**
 * Hook for caching stock search results
 */
export function useCachedStockSearch(query: string, fetcher: () => Promise<any>) {
  return useCache(`stock_search_${query}`, fetcher, DEFAULT_CACHE_CONFIGS.stockSearch)
}

/**
 * Hook for caching live prices with stale-while-revalidate
 */
export function useCachedLivePrice(symbol: string, fetcher: () => Promise<any>) {
  return useCache(`live_price_${symbol}`, fetcher, DEFAULT_CACHE_CONFIGS.livePrice)
}

/**
 * Hook for caching technical analysis
 */
export function useCachedTechnicalAnalysis(symbol: string, period: string, fetcher: () => Promise<any>) {
  return useCache(`technical_analysis_${symbol}_${period}`, fetcher, DEFAULT_CACHE_CONFIGS.technicalAnalysis)
}

/**
 * Hook for caching market summary
 */
export function useCachedMarketSummary(fetcher: () => Promise<any>) {
  return useCache('market_summary', fetcher, DEFAULT_CACHE_CONFIGS.marketSummary)
}

/**
 * Utility functions for cache management
 */
export const cacheUtils = {
  clear: () => globalCache.clear(),
  delete: (key: string) => globalCache.delete(key),
  stats: () => globalCache.stats(),
  
  // Invalidate all cache entries matching a pattern
  invalidatePattern: (pattern: string) => {
    const keysToDelete: string[] = []
    globalCache['cache'].forEach((_, key) => {
      if (key.includes(pattern)) {
        keysToDelete.push(key)
      }
    })
    keysToDelete.forEach(key => globalCache.delete(key))
    console.log(`🗑️ Invalidated ${keysToDelete.length} cache entries matching '${pattern}'`)
  }
}

export default useCache
