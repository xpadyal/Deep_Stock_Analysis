"""
In-memory caching utility with TTL (Time To Live) support
This provides Redis-like functionality without requiring external dependencies
"""

import time
import threading
import json
from typing import Any, Optional, Dict, Union
from functools import wraps
import hashlib


class TTLCache:
    """Thread-safe in-memory cache with TTL support"""
    
    def __init__(self):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._lock = threading.RLock()
        self._cleanup_interval = 300  # 5 minutes
        self._last_cleanup = time.time()
    
    def _cleanup_expired(self):
        """Remove expired entries from cache"""
        current_time = time.time()
        
        # Only cleanup if enough time has passed
        if current_time - self._last_cleanup < self._cleanup_interval:
            return
            
        with self._lock:
            expired_keys = []
            for key, entry in self._cache.items():
                if entry['expires_at'] <= current_time:
                    expired_keys.append(key)
            
            for key in expired_keys:
                del self._cache[key]
            
            self._last_cleanup = current_time
    
    def set(self, key: str, value: Any, ttl_seconds: int = 300):
        """Set a value in cache with TTL"""
        expires_at = time.time() + ttl_seconds
        
        with self._lock:
            self._cache[key] = {
                'value': value,
                'expires_at': expires_at,
                'created_at': time.time()
            }
        
        # Cleanup expired entries periodically
        self._cleanup_expired()
    
    def get(self, key: str) -> Optional[Any]:
        """Get a value from cache if not expired"""
        with self._lock:
            if key not in self._cache:
                return None
            
            entry = self._cache[key]
            
            # Check if expired
            if entry['expires_at'] <= time.time():
                del self._cache[key]
                return None
            
            return entry['value']
    
    def delete(self, key: str) -> bool:
        """Delete a key from cache"""
        with self._lock:
            if key in self._cache:
                del self._cache[key]
                return True
            return False
    
    def clear(self):
        """Clear all cache entries"""
        with self._lock:
            self._cache.clear()
    
    def stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        with self._lock:
            current_time = time.time()
            total_entries = len(self._cache)
            expired_entries = sum(1 for entry in self._cache.values() 
                                if entry['expires_at'] <= current_time)
            
            return {
                'total_entries': total_entries,
                'active_entries': total_entries - expired_entries,
                'expired_entries': expired_entries,
                'memory_usage_estimate': len(json.dumps(list(self._cache.keys())))
            }


# Global cache instance
cache = TTLCache()


def generate_cache_key(*args, **kwargs) -> str:
    """Generate a consistent cache key from function arguments"""
    # Create a string representation of all arguments
    key_data = {
        'args': args,
        'kwargs': sorted(kwargs.items())
    }
    key_string = json.dumps(key_data, sort_keys=True, default=str)
    
    # Hash the key to keep it manageable
    return hashlib.md5(key_string.encode()).hexdigest()


def cached(ttl_seconds: int = 300, key_prefix: str = ""):
    """
    Decorator to cache function results
    
    Args:
        ttl_seconds: Time to live in seconds (default: 5 minutes)
        key_prefix: Prefix for cache key (default: function name)
    
    Usage:
        @cached(ttl_seconds=600, key_prefix="stock_data")
        def get_stock_price(symbol):
            # expensive operation
            return price
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Generate cache key
            prefix = key_prefix or func.__name__
            cache_key = f"{prefix}:{generate_cache_key(*args, **kwargs)}"
            
            # Try to get from cache first
            cached_result = cache.get(cache_key)
            if cached_result is not None:
                print(f"📋 Cache HIT for {prefix}")
                return cached_result
            
            # Not in cache, execute function
            print(f"🔄 Cache MISS for {prefix} - executing function")
            result = func(*args, **kwargs)
            
            # Store in cache
            cache.set(cache_key, result, ttl_seconds)
            
            return result
        
        # Add cache management methods to the function
        wrapper.cache_clear = lambda: cache.clear()
        wrapper.cache_stats = lambda: cache.stats()
        
        return wrapper
    return decorator


def invalidate_cache_pattern(pattern: str):
    """Invalidate all cache keys matching a pattern"""
    with cache._lock:
        keys_to_delete = [key for key in cache._cache.keys() if pattern in key]
        for key in keys_to_delete:
            del cache._cache[key]
    print(f"🗑️ Invalidated {len(keys_to_delete)} cache entries matching '{pattern}'")


# Cache configurations for different data types
CACHE_CONFIGS = {
    # Static/semi-static data - cache longer
    'popular_stocks': 300,        # 5 minutes
    'market_summary': 180,        # 3 minutes
    'technical_indicators': 240,  # 4 minutes
    'chart_data': 300,           # 5 minutes
    'stock_search': 600,         # 10 minutes
    
    # Frequently changing data - cache shorter
    'live_prices': 30,           # 30 seconds
    'single_stock_price': 15,    # 15 seconds
    
    # AI analysis - cache longer since it's expensive
    'technical_analysis': 900,   # 15 minutes
    'research_results': 1800,    # 30 minutes
    
    # User-specific data - cache shorter
    'portfolio_data': 60,        # 1 minute
    'transaction_history': 300,  # 5 minutes
}


def get_cache_ttl(data_type: str) -> int:
    """Get TTL for a specific data type"""
    return CACHE_CONFIGS.get(data_type, 300)  # Default 5 minutes


