"""
Live Stock Prices API
Provides real-time stock price data using yfinance for consistency
Enhanced with intelligent caching system
"""

import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime
import logging
from concurrent.futures import ThreadPoolExecutor
import time
import yfinance as yf
from utils.cache import cached, get_cache_ttl

logger = logging.getLogger(__name__)

# Popular stocks for live dashboard
POPULAR_STOCKS = [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'BRK-B',
    'UNH', 'V', 'PG', 'JPM', 'HD', 'MA', 'DIS', 'PYPL', 'ADBE',
    'CRM', 'NFLX', 'INTC', 'AMD', 'CSCO', 'ORCL', 'IBM', 'QCOM', 'TXN',
    'AVGO', 'COST', 'PEP', 'KO', 'WMT', 'BAC', 'XOM', 'CVX', 'ABBV',
    'LLY', 'TMO', 'ACN', 'DHR', 'VZ', 'T', 'CMCSA', 'NEE', 'SO', 'DUK'
]

class LiveStockPrice:
    """Live stock price data model"""
    
    def __init__(self, symbol: str, name: str = None):
        self.symbol = symbol.upper()
        self.name = name or symbol.upper()
    
    @cached(ttl_seconds=get_cache_ttl('single_stock_price'), key_prefix="stock_price")
    def get_current_price_data(self) -> Dict[str, Any]:
        """
        Get current price data for a single stock using yfinance
        
        Returns:
            Dictionary containing live price data
        """
        try:
            # Fetch data from yfinance
            ticker = yf.Ticker(self.symbol)
            info = ticker.info
            hist = ticker.history(period="2d")  # Get 2 days to have previous close
            
            if hist.empty:
                return {"symbol": self.symbol, "error": "No data found"}
            
            # Extract price data
            current_price = info.get('currentPrice') or info.get('regularMarketPrice') 
            if current_price is None and not hist.empty:
                current_price = hist['Close'].iloc[-1]
                
            prev_close = info.get('previousClose') or info.get('regularMarketPreviousClose')
            if prev_close is None and len(hist) >= 2:
                prev_close = hist['Close'].iloc[-2]
            elif prev_close is None and len(hist) >= 1:
                prev_close = hist['Open'].iloc[-1]  # Use today's open as fallback
                
            # Ensure we have valid price data
            if current_price is None or prev_close is None:
                return {"symbol": self.symbol, "error": "Price data unavailable"}
            
            # Calculate changes
            change = current_price - prev_close
            change_percent = (change / prev_close) * 100 if prev_close else 0

            # Get daily high/low from today's data
            day_high = hist['High'].iloc[-1] if not hist.empty else current_price
            day_low = hist['Low'].iloc[-1] if not hist.empty else current_price
            volume = int(hist['Volume'].iloc[-1]) if not hist.empty else 0

            # Get profile data from yfinance info
            profile = {
                'name': info.get('longName', self.symbol),
                'currency': info.get('currency', 'USD'),
                'exchange': info.get('exchange', 'NASDAQ'),
                'country': info.get('country', 'US')
            }
            
            # Get additional financial metrics
            market_cap = info.get('marketCap')
            pe_ratio = info.get('trailingPE') 
            dividend_yield = info.get('dividendYield')

            market_status = self._get_market_status()
            
            return {
                "symbol": self.symbol,
                "name": profile.get('name', self.name),
                "current_price": round(float(current_price), 2),
                "previous_close": round(float(prev_close), 2),
                "change": round(float(change), 2),
                "change_percent": round(float(change_percent), 2),
                "volume": int(volume) if volume is not None else None,
                "day_high": round(float(day_high), 2),
                "day_low": round(float(day_low), 2),
                "market_cap": market_cap,
                "pe_ratio": round(float(pe_ratio), 2) if pe_ratio else None,
                "dividend_yield": round(float(dividend_yield) * 100, 2) if dividend_yield else None,
                "currency": profile.get('currency', 'USD'),
                "exchange": profile.get('exchange', ''),
                "market_status": market_status,
                "last_updated": datetime.now().isoformat(),
                "timestamp": int(time.time() * 1000)  # Milliseconds for frontend
            }
            
        except Exception as e:
            logger.error(f"❌ Error getting price data for {self.symbol}: {e}")
            return {
                "symbol": self.symbol,
                "name": self.name,
                "error": f"Failed to fetch data: {str(e)}",
                "last_updated": datetime.now().isoformat()
            }
    
    def _get_market_status(self) -> str:
        """
        Determine if market is open, closed, or pre/post market
        
        Returns:
            Market status string
        """
        try:
            now = datetime.now()
            weekday = now.weekday()
            
            # Check if it's weekend
            if weekday >= 5:  # Saturday = 5, Sunday = 6
                return "closed"
            
            # Check market hours (9:30 AM - 4:00 PM ET)
            market_open = now.replace(hour=9, minute=30, second=0, microsecond=0)
            market_close = now.replace(hour=16, minute=0, second=0, microsecond=0)
            
            if now < market_open:
                return "pre_market"
            elif market_open <= now <= market_close:
                return "open"
            else:
                return "after_hours"
                
        except:
            return "unknown"

@cached(ttl_seconds=get_cache_ttl('single_stock_price'), key_prefix="single_stock")
def fetch_single_stock_price(symbol: str) -> Dict[str, Any]:
    """
    Fetch price data for a single stock (for threading)
    
    Args:
        symbol: Stock symbol
        
    Returns:
        Price data dictionary
    """
    stock = LiveStockPrice(symbol)
    return stock.get_current_price_data()

@cached(ttl_seconds=get_cache_ttl('live_prices'), key_prefix="live_prices")
def _get_live_prices_cached(symbols_tuple: tuple) -> Dict[str, Any]:
    """
    Internal cached function for live prices
    
    Args:
        symbols_tuple: Tuple of stock symbols (for hashable cache key)
        
    Returns:
        Dictionary containing live price data for all stocks
    """
    symbols = list(symbols_tuple)
    
    try:
        # Use ThreadPoolExecutor for concurrent fetching
        with ThreadPoolExecutor(max_workers=10) as executor:
            # Submit all tasks
            future_to_symbol = {
                executor.submit(fetch_single_stock_price, symbol): symbol 
                for symbol in symbols
            }
            
            # Collect results
            results = []
            for future in future_to_symbol:
                try:
                    result = future.result(timeout=10)  # 10 second timeout per stock
                    if "error" not in result:
                        results.append(result)
                    else:
                        logger.warning(f"⚠️ Failed to fetch {result['symbol']}: {result['error']}")
                except Exception as e:
                    symbol = future_to_symbol[future]
                    logger.error(f"❌ Timeout or error fetching {symbol}: {e}")
                    results.append({
                        "symbol": symbol,
                        "name": symbol,
                        "error": f"Timeout or error: {str(e)}",
                        "last_updated": datetime.now().isoformat()
                    })

        return {
            "stocks": results,
            "last_updated": time.time(),
            "cached": False,
            "count": len(results),
            "market_summary": _calculate_market_summary(results)
        }
        
    except Exception as e:
        logger.error(f"❌ Error fetching live prices: {e}")
        return {
            "stocks": [],
            "error": f"Failed to fetch live prices: {str(e)}",
            "last_updated": time.time(),
            "cached": False,
            "count": 0
        }


async def get_live_prices(symbols: Optional[List[str]] = None, use_cache: bool = True) -> Dict[str, Any]:
    """
    Get live prices for multiple stocks with intelligent caching
    
    Args:
        symbols: List of stock symbols (defaults to popular stocks)
        use_cache: Whether to use cached data if available
        
    Returns:
        Dictionary containing live price data for all stocks
    """
    # Use default symbols if none provided
    if symbols is None:
        symbols = POPULAR_STOCKS[:20]  # Limit to top 20 for performance
    
    # Convert to tuple for cache key (lists aren't hashable)
    symbols_tuple = tuple(sorted(symbols))
    
    if use_cache:
        # Use cached version
        return _get_live_prices_cached(symbols_tuple)
    else:
        # Bypass cache
        return _get_live_prices_cached.__wrapped__(symbols_tuple)

@cached(ttl_seconds=get_cache_ttl('market_summary'), key_prefix="market_summary")
def _calculate_market_summary(stocks: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Calculate market summary statistics
    
    Args:
        stocks: List of stock data
        
    Returns:
        Market summary dictionary
    """
    if not stocks:
        return {}
    
    valid_stocks = [s for s in stocks if "error" not in s]
    if not valid_stocks:
        return {}
    
    # Calculate summary statistics
    total_change = sum(s.get("change", 0) for s in valid_stocks)
    total_change_percent = sum(s.get("change_percent", 0) for s in valid_stocks)
    avg_change_percent = total_change_percent / len(valid_stocks)
    
    # Count gainers/losers
    gainers = len([s for s in valid_stocks if s.get("change", 0) > 0])
    losers = len([s for s in valid_stocks if s.get("change", 0) < 0])
    unchanged = len([s for s in valid_stocks if s.get("change", 0) == 0])
    
    # Find top gainers/losers
    top_gainers = sorted(valid_stocks, key=lambda x: x.get("change_percent", 0), reverse=True)[:3]
    top_losers = sorted(valid_stocks, key=lambda x: x.get("change_percent", 0))[:3]
    
    return {
        "total_stocks": len(valid_stocks),
        "avg_change_percent": round(avg_change_percent, 2),
        "gainers": gainers,
        "losers": losers,
        "unchanged": unchanged,
        "top_gainers": [
            {"symbol": s["symbol"], "change_percent": s.get("change_percent", 0)}
            for s in top_gainers
        ],
        "top_losers": [
            {"symbol": s["symbol"], "change_percent": s.get("change_percent", 0)}
            for s in top_losers
        ]
    }

@cached(ttl_seconds=get_cache_ttl('single_stock_price'), key_prefix="single_stock_price")
def get_stock_price_by_symbol(symbol: str) -> Dict[str, Any]:
    """
    Get live price for a single stock symbol
    
    Args:
        symbol: Stock symbol
        
    Returns:
        Price data dictionary
    """
    stock = LiveStockPrice(symbol)
    return stock.get_current_price_data()

# Export functions for API use
__all__ = [
    'get_live_prices',
    'get_stock_price_by_symbol',
    'POPULAR_STOCKS',
    'LiveStockPrice'
]

