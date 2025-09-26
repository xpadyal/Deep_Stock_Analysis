# technical_tools.py
from langchain_core.tools import tool
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

@tool
def get_stock_price(symbol: str) -> Dict[str, Any]:
    """
    Get real-time stock price and basic market data.
    
    Args:
        symbol: Stock symbol (e.g., "AAPL", "TSLA", "MSFT")
        
    Returns:
        Dictionary containing price data and basic metrics
    """

    try:
        import yfinance as yf
        ticker = yf.Ticker(symbol)
        info = ticker.info
        hist = ticker.history(period="1d")
        
        if hist.empty:
            return {"error": f"No data found for symbol: {symbol}"}
        
        current_price = hist['Close'].iloc[-1]
        prev_close = info.get('previousClose', current_price)
        change = current_price - prev_close
        change_percent = (change / prev_close) * 100 if prev_close != 0 else 0
        
        return {
            "symbol": symbol,
            "current_price": round(current_price, 2),
            "previous_close": round(prev_close, 2),
            "change": round(change, 2),
            "change_percent": round(change_percent, 2),
            "volume": int(hist['Volume'].iloc[-1]),
            "market_cap": info.get('marketCap', 0),
            "currency": info.get('currency', 'USD'),
            "timestamp": hist.index[-1].strftime('%Y-%m-%d %H:%M:%S')
        }
        
    except Exception as e:
        logger.error(f"❌ Error getting stock price for {symbol}: {e}")
        return {"error": f"Failed to get data for {symbol}: {str(e)}"}

@tool
def get_technical_indicators(symbol: str, period: str = "1y") -> Dict[str, Any]:
    """
    Get technical analysis indicators for a stock.
    
    Args:
        symbol: Stock symbol (e.g., "AAPL", "TSLA", "MSFT")
        period: Time period for analysis (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max)
        
    Returns:
        Dictionary containing technical indicators
    """

    try:
        import yfinance as yf
        import pandas as pd
        import numpy as np
        
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period)
        
        if hist.empty:
            return {"error": f"No data found for symbol: {symbol}"}
        
        # Calculate technical indicators
        close_prices = hist['Close']
        high_prices = hist['High']
        low_prices = hist['Low']
        volume = hist['Volume']
        
        # Moving Averages
        sma_20 = close_prices.rolling(window=20).mean().iloc[-1]
        sma_50 = close_prices.rolling(window=50).mean().iloc[-1]
        sma_200 = close_prices.rolling(window=200).mean().iloc[-1]
        
        # RSI (Relative Strength Index)
        delta = close_prices.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / loss
        rsi = 100 - (100 / (1 + rs)).iloc[-1]
        
        # MACD
        exp1 = close_prices.ewm(span=12).mean()
        exp2 = close_prices.ewm(span=26).mean()
        macd = exp1 - exp2
        macd_signal = macd.ewm(span=9).mean()
        macd_histogram = macd - macd_signal
        
        # Bollinger Bands
        bb_period = 20
        bb_std = close_prices.rolling(window=bb_period).std()
        bb_middle = close_prices.rolling(window=bb_period).mean()
        bb_upper = bb_middle + (bb_std * 2)
        bb_lower = bb_middle - (bb_std * 2)
        
        # Stochastic Oscillator
        low_14 = low_prices.rolling(window=14).min()
        high_14 = high_prices.rolling(window=14).max()
        k_percent = 100 * ((close_prices - low_14) / (high_14 - low_14))
        d_percent = k_percent.rolling(window=3).mean()
        
        # Williams %R
        williams_r = -100 * ((high_14 - close_prices) / (high_14 - low_14))
        
        # Average Directional Index (ADX)
        def calculate_adx(high, low, close, period=14):
            tr1 = high - low
            tr2 = abs(high - close.shift())
            tr3 = abs(low - close.shift())
            tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
            
            plus_dm = high.diff()
            minus_dm = low.diff() * -1
            plus_dm[plus_dm < 0] = 0
            minus_dm[minus_dm < 0] = 0
            
            plus_di = 100 * (plus_dm.rolling(window=period).mean() / tr.rolling(window=period).mean())
            minus_di = 100 * (minus_dm.rolling(window=period).mean() / tr.rolling(window=period).mean())
            
            dx = 100 * abs(plus_di - minus_di) / (plus_di + minus_di)
            adx = dx.rolling(window=period).mean()
            
            return adx.iloc[-1], plus_di.iloc[-1], minus_di.iloc[-1]
        
        adx, plus_di, minus_di = calculate_adx(high_prices, low_prices, close_prices)
        
        # Commodity Channel Index (CCI)
        typical_price = (high_prices + low_prices + close_prices) / 3
        sma_tp = typical_price.rolling(window=20).mean()
        mad = typical_price.rolling(window=20).apply(lambda x: np.mean(np.abs(x - x.mean())))
        cci = (typical_price - sma_tp) / (0.015 * mad)
        
        # Money Flow Index (MFI)
        typical_price = (high_prices + low_prices + close_prices) / 3
        money_flow = typical_price * volume
        positive_flow = money_flow.where(typical_price > typical_price.shift(), 0).rolling(window=14).sum()
        negative_flow = money_flow.where(typical_price < typical_price.shift(), 0).rolling(window=14).sum()
        mfi = 100 - (100 / (1 + positive_flow / negative_flow))
        
        # On-Balance Volume (OBV)
        obv = volume.copy()
        for i in range(1, len(close_prices)):
            if close_prices.iloc[i] > close_prices.iloc[i-1]:
                obv.iloc[i] = obv.iloc[i-1] + volume.iloc[i]
            elif close_prices.iloc[i] < close_prices.iloc[i-1]:
                obv.iloc[i] = obv.iloc[i-1] - volume.iloc[i]
            else:
                obv.iloc[i] = obv.iloc[i-1]
        
        # Exponential Moving Averages
        ema_12 = close_prices.ewm(span=12).mean().iloc[-1]
        ema_26 = close_prices.ewm(span=26).mean().iloc[-1]
        ema_50 = close_prices.ewm(span=50).mean().iloc[-1]
        
        # Support and Resistance
        recent_high = high_prices.tail(20).max()
        recent_low = low_prices.tail(20).min()
        current_price = close_prices.iloc[-1]
        
        # Volume analysis
        avg_volume = volume.tail(20).mean()
        current_volume = volume.iloc[-1]
        volume_ratio = current_volume / avg_volume if avg_volume > 0 else 1
        
        return {
            "symbol": symbol,
            "period": period,
            "current_price": round(current_price, 2),
            "moving_averages": {
                "sma_20": round(sma_20, 2) if not pd.isna(sma_20) else None,
                "sma_50": round(sma_50, 2) if not pd.isna(sma_50) else None,
                "sma_200": round(sma_200, 2) if not pd.isna(sma_200) else None,
                "ema_12": round(ema_12, 2) if not pd.isna(ema_12) else None,
                "ema_26": round(ema_26, 2) if not pd.isna(ema_26) else None,
                "ema_50": round(ema_50, 2) if not pd.isna(ema_50) else None
            },
            "rsi": round(rsi, 2) if not pd.isna(rsi) else None,
            "macd": {
                "macd": round(macd.iloc[-1], 4) if not pd.isna(macd.iloc[-1]) else None,
                "signal": round(macd_signal.iloc[-1], 4) if not pd.isna(macd_signal.iloc[-1]) else None,
                "histogram": round(macd_histogram.iloc[-1], 4) if not pd.isna(macd_histogram.iloc[-1]) else None
            },
            "stochastic": {
                "k_percent": round(k_percent.iloc[-1], 2) if not pd.isna(k_percent.iloc[-1]) else None,
                "d_percent": round(d_percent.iloc[-1], 2) if not pd.isna(d_percent.iloc[-1]) else None
            },
            "williams_r": round(williams_r.iloc[-1], 2) if not pd.isna(williams_r.iloc[-1]) else None,
            "adx": {
                "adx": round(adx, 2) if not pd.isna(adx) else None,
                "plus_di": round(plus_di, 2) if not pd.isna(plus_di) else None,
                "minus_di": round(minus_di, 2) if not pd.isna(minus_di) else None
            },
            "cci": round(cci.iloc[-1], 2) if not pd.isna(cci.iloc[-1]) else None,
            "mfi": round(mfi.iloc[-1], 2) if not pd.isna(mfi.iloc[-1]) else None,
            "obv": int(obv.iloc[-1]) if not pd.isna(obv.iloc[-1]) else None,
            "bollinger_bands": {
                "upper": round(bb_upper.iloc[-1], 2) if not pd.isna(bb_upper.iloc[-1]) else None,
                "middle": round(bb_middle.iloc[-1], 2) if not pd.isna(bb_middle.iloc[-1]) else None,
                "lower": round(bb_lower.iloc[-1], 2) if not pd.isna(bb_lower.iloc[-1]) else None
            },
            "support_resistance": {
                "recent_high": round(recent_high, 2),
                "recent_low": round(recent_low, 2),
                "current_price": round(current_price, 2)
            },
            "volume": {
                "current": int(current_volume),
                "average_20d": int(avg_volume),
                "ratio": round(volume_ratio, 2)
            },
            "timestamp": hist.index[-1].strftime('%Y-%m-%d %H:%M:%S')
        }
        
    except Exception as e:
        logger.error(f"❌ Error getting technical indicators for {symbol}: {e}")
        return {"error": f"Failed to get technical data for {symbol}: {str(e)}"}

@tool
def get_price_history(symbol: str, period: str = "1y") -> Dict[str, Any]:
    """
    Get historical price data for technical analysis.
    
    Args:
        symbol: Stock symbol (e.g., "AAPL", "TSLA", "MSFT")
        period: Time period for analysis (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max)
        
    Returns:
        Dictionary containing historical price data
    """

    try:
        import yfinance as yf
        import pandas as pd
        import numpy as np
        
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period)
        
        if hist.empty:
            return {"error": f"No data found for symbol: {symbol}"}
        
        # Calculate price changes
        price_changes = hist['Close'].pct_change().dropna()
        
        # Calculate volatility (annualized)
        volatility = price_changes.std() * np.sqrt(252) * 100
        
        # Calculate returns
        total_return = ((hist['Close'].iloc[-1] / hist['Close'].iloc[0]) - 1) * 100
        
        # Get recent performance
        recent_1d = ((hist['Close'].iloc[-1] / hist['Close'].iloc[-2]) - 1) * 100 if len(hist) > 1 else 0
        recent_5d = ((hist['Close'].iloc[-1] / hist['Close'].iloc[-6]) - 1) * 100 if len(hist) > 5 else 0
        recent_1m = ((hist['Close'].iloc[-1] / hist['Close'].iloc[-22]) - 1) * 100 if len(hist) > 22 else 0
        
        # Handle NaN values
        recent_1d = 0 if pd.isna(recent_1d) else recent_1d
        recent_5d = 0 if pd.isna(recent_5d) else recent_5d
        recent_1m = 0 if pd.isna(recent_1m) else recent_1m
        total_return = 0 if pd.isna(total_return) else total_return
        volatility = 0 if pd.isna(volatility) else volatility
        
        return {
            "symbol": symbol,
            "period": period,
            "data_points": len(hist),
            "price_range": {
                "high": round(hist['High'].max(), 2),
                "low": round(hist['Low'].min(), 2),
                "current": round(hist['Close'].iloc[-1], 2)
            },
            "performance": {
                "total_return": round(total_return, 2),
                "volatility": round(volatility, 2),
                "recent_1d": round(recent_1d, 2),
                "recent_5d": round(recent_5d, 2),
                "recent_1m": round(recent_1m, 2)
            },
            "volume": {
                "average": int(hist['Volume'].mean()),
                "recent": int(hist['Volume'].iloc[-1])
            },
            "timestamp": hist.index[-1].strftime('%Y-%m-%d %H:%M:%S')
        }
        
    except Exception as e:
        logger.error(f"❌ Error getting price history for {symbol}: {e}")
        return {"error": f"Failed to get price history for {symbol}: {str(e)}"}

@tool
def get_chart_data(symbol: str, period: str = "1y") -> Dict[str, Any]:
    """
    Get formatted chart data for frontend visualization.
    
    Args:
        symbol: Stock symbol (e.g., "AAPL", "TSLA", "MSFT")
        period: Time period for analysis (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max)
        
    Returns:
        Dictionary containing chart-ready data with dates and prices
    """

    try:
        import yfinance as yf
        import pandas as pd
        
        # Use yfinance instead of Finnhub for consistency
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period)
        
        if hist.empty:
            return {"error": f"No data found for symbol: {symbol}"}

        chart_data = []
        for i, (date, row) in enumerate(hist.iterrows()):
            chart_data.append({
                "date": date.strftime('%Y-%m-%d'),
                "timestamp": int(date.timestamp()) * 1000,
                "open": round(row['Open'], 2),
                "high": round(row['High'], 2),
                "low": round(row['Low'], 2),
                "close": round(row['Close'], 2),
                "volume": int(row['Volume'])
            })
        
        current_price = round(hist['Close'].iloc[-1], 2)
 
        return {
            "symbol": symbol,
            "period": period,
            "current_price": current_price,
            "chart_data": chart_data,
            "data_points": len(chart_data)
        }
        
    except Exception as e:
        logger.error(f"❌ Error getting chart data for {symbol}: {e}")
        return {"error": f"Failed to get chart data for {symbol}: {str(e)}"}

# Export technical analysis tools
technical_tools = [get_stock_price, get_technical_indicators, get_price_history, get_chart_data]