"""
Live Prices API Endpoints
FastAPI routes for live stock price data
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import logging
from services.live_prices import get_live_prices, get_stock_price_by_symbol, POPULAR_STOCKS
import asyncio

logger = logging.getLogger(__name__)

# Create router for live prices endpoints
live_prices_router = APIRouter(prefix="/live-prices", tags=["live-prices"])

@live_prices_router.get("/")
async def get_live_stock_prices(
    symbols: Optional[str] = Query(None, description="Comma-separated list of stock symbols"),
    use_cache: bool = Query(True, description="Use cached data if available")
) -> dict:
    """
    Get live stock prices for popular stocks or specified symbols
    
    Args:
        symbols: Optional comma-separated list of stock symbols
        use_cache: Whether to use cached data if available
        
    Returns:
        Dictionary containing live price data for all requested stocks
    """
    try:
        # Parse symbols if provided
        symbol_list = None
        if symbols:
            symbol_list = [s.strip().upper() for s in symbols.split(',') if s.strip()]

        else:
            logger.info("📈 Fetching live prices for popular stocks")

        # Get live prices
        result = await get_live_prices(symbols=symbol_list, use_cache=use_cache)
        
        return {
            "success": True,
            "data": result,
            "message": f"Retrieved live prices for {result.get('count', 0)} stocks"
        }
        
    except Exception as e:
        logger.error(f"❌ Error in live prices API: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch live prices: {str(e)}"
        )

@live_prices_router.get("/popular")
async def get_popular_stocks_prices() -> dict:
    """
    Get live prices for popular stocks (cached for 30 seconds)
    
    Returns:
        Dictionary containing live price data for popular stocks
    """
    try:

        # Get popular stocks (limit to top 10 for performance)
        popular_symbols = POPULAR_STOCKS[:10]
        result = await get_live_prices(symbols=popular_symbols, use_cache=True)
        
        return {
            "success": True,
            "data": result,
            "message": f"Retrieved live prices for {len(popular_symbols)} popular stocks"
        }
        
    except Exception as e:
        logger.error(f"❌ Error fetching popular stocks prices: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch popular stocks prices: {str(e)}"
        )

@live_prices_router.get("/symbol/{symbol}")
async def get_single_stock_price(symbol: str) -> dict:
    """
    Get live price for a single stock symbol
    
    Args:
        symbol: Stock symbol (e.g., AAPL, TSLA, MSFT)
        
    Returns:
        Dictionary containing live price data for the specified stock
    """
    try:
        symbol = symbol.upper().strip()

        # Get single stock price
        result = get_stock_price_by_symbol(symbol)
        
        if "error" in result:
            raise HTTPException(
                status_code=404,
                detail=f"Stock symbol '{symbol}' not found or data unavailable"
            )
        
        return {
            "success": True,
            "data": result,
            "message": f"Retrieved live price for {symbol}"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error fetching single stock price for {symbol}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch price for {symbol}: {str(e)}"
        )

@live_prices_router.get("/symbols")
async def get_multiple_stock_prices(
    symbols: str = Query(..., description="Comma-separated list of stock symbols")
) -> dict:
    """
    Get live prices for multiple specific stock symbols
    
    Args:
        symbols: Comma-separated list of stock symbols
        
    Returns:
        Dictionary containing live price data for all specified stocks
    """
    try:
        # Parse and validate symbols
        symbol_list = [s.strip().upper() for s in symbols.split(',') if s.strip()]
        
        if not symbol_list:
            raise HTTPException(
                status_code=400,
                detail="No valid stock symbols provided"
            )
        
        if len(symbol_list) > 50:
            raise HTTPException(
                status_code=400,
                detail="Too many symbols requested. Maximum 50 symbols allowed."
            )

        # Get live prices for specified symbols
        result = await get_live_prices(symbols=symbol_list, use_cache=True)
        
        return {
            "success": True,
            "data": result,
            "message": f"Retrieved live prices for {result.get('count', 0)} stocks"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error fetching multiple stock prices: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch prices for specified symbols: {str(e)}"
        )

@live_prices_router.get("/market-summary")
async def get_market_summary() -> dict:
    """
    Get market summary with top gainers, losers, and overall statistics
    
    Returns:
        Dictionary containing market summary data
    """
    try:

        # Get popular stocks data (limit to 15 symbols)
        result = await get_live_prices(symbols=POPULAR_STOCKS[:15], use_cache=True)
        
        if "error" in result:
            raise HTTPException(
                status_code=500,
                detail="Failed to fetch market data"
            )
        
        market_summary = result.get("market_summary", {})
        
        return {
            "success": True,
            "data": {
                "summary": market_summary,
                "last_updated": result.get("last_updated"),
                "cached": result.get("cached", False)
            },
            "message": "Retrieved market summary"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error fetching market summary: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch market summary: {str(e)}"
        )

