# stock_search.py
import yfinance as yf
import pandas as pd
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

def search_stocks(query: str, limit: int = 20) -> List[Dict[str, Any]]:
    """
    Search for stocks by symbol or company name
    
    Args:
        query: Search query (symbol or company name)
        limit: Maximum number of results to return
        
    Returns:
        List of stock information dictionaries
    """

    try:
        # Common stock symbols for major companies
        popular_stocks = {
            'AAPL': 'Apple Inc.',
            'MSFT': 'Microsoft Corporation',
            'GOOGL': 'Alphabet Inc. Class A',
            'AMZN': 'Amazon.com Inc.',
            'TSLA': 'Tesla Inc.',
            'META': 'Meta Platforms Inc.',
            'NVDA': 'NVIDIA Corporation',
            'BRK-B': 'Berkshire Hathaway Inc. Class B',
            'UNH': 'UnitedHealth Group Incorporated',
            'JNJ': 'Johnson & Johnson',
            'V': 'Visa Inc.',
            'PG': 'Procter & Gamble Company',
            'JPM': 'JPMorgan Chase & Co.',
            'HD': 'Home Depot Inc.',
            'MA': 'Mastercard Incorporated',
            'DIS': 'Walt Disney Company',
            'PYPL': 'PayPal Holdings Inc.',
            'ADBE': 'Adobe Inc.',
            'CRM': 'Salesforce Inc.',
            'NFLX': 'Netflix Inc.',
            'INTC': 'Intel Corporation',
            'AMD': 'Advanced Micro Devices Inc.',
            'CSCO': 'Cisco Systems Inc.',
            'ORCL': 'Oracle Corporation',
            'IBM': 'International Business Machines Corporation',
            'QCOM': 'QUALCOMM Incorporated',
            'TXN': 'Texas Instruments Incorporated',
            'AVGO': 'Broadcom Inc.',
            'COST': 'Costco Wholesale Corporation',
            'PEP': 'PepsiCo Inc.',
            'KO': 'Coca-Cola Company',
            'WMT': 'Walmart Inc.',
            'BAC': 'Bank of America Corporation',
            'XOM': 'Exxon Mobil Corporation',
            'CVX': 'Chevron Corporation',
            'ABBV': 'AbbVie Inc.',
            'LLY': 'Eli Lilly and Company',
            'TMO': 'Thermo Fisher Scientific Inc.',
            'ACN': 'Accenture plc',
            'DHR': 'Danaher Corporation',
            'VZ': 'Verizon Communications Inc.',
            'T': 'AT&T Inc.',
            'CMCSA': 'Comcast Corporation',
            'NEE': 'NextEra Energy Inc.',
            'SO': 'Southern Company',
            'DUK': 'Duke Energy Corporation',
            'EXC': 'Exelon Corporation',
            'AEP': 'American Electric Power Company Inc.',
            'XEL': 'Xcel Energy Inc.',
            'WEC': 'WEC Energy Group Inc.',
            'ES': 'Eversource Energy',
            'EIX': 'Edison International',
            'PEG': 'Public Service Enterprise Group Incorporated',
            'SRE': 'Sempra Energy',
            'FE': 'FirstEnergy Corp.',
            'ETR': 'Entergy Corporation',
            'AEE': 'Ameren Corporation',
            'LNT': 'Alliant Energy Corporation',
            'CMS': 'CMS Energy Corporation',
            'DTE': 'DTE Energy Company',
            'AWK': 'American Water Works Company Inc.',
            'CNP': 'CenterPoint Energy Inc.',
            'NI': 'NiSource Inc.',
            'PNW': 'Pinnacle West Capital Corporation',
            'ED': 'Consolidated Edison Inc.',
            'EXAS': 'Exact Sciences Corporation',
            'ILMN': 'Illumina Inc.',
            'MRNA': 'Moderna Inc.',
            'BNTX': 'BioNTech SE',
            'GILD': 'Gilead Sciences Inc.',
            'AMGN': 'Amgen Inc.',
            'BIIB': 'Biogen Inc.',
            'REGN': 'Regeneron Pharmaceuticals Inc.',
            'VRTX': 'Vertex Pharmaceuticals Incorporated',
            'ISRG': 'Intuitive Surgical Inc.',
            'DXCM': 'DexCom Inc.',
            'TELADOC': 'Teladoc Health Inc.',
            'ZTS': 'Zoetis Inc.',
            'HUM': 'Humana Inc.',
            'ANTM': 'Anthem Inc.',
            'CI': 'Cigna Corporation',
            'CVS': 'CVS Health Corporation',
            'WBA': 'Walgreens Boots Alliance Inc.',
            'PFE': 'Pfizer Inc.',
            'MRK': 'Merck & Co Inc.',
            'ABT': 'Abbott Laboratories',
            'TMO': 'Thermo Fisher Scientific Inc.',
            'DHR': 'Danaher Corporation',
            'BDX': 'Becton Dickinson and Company',
            'BSX': 'Boston Scientific Corporation',
            'EW': 'Edwards Lifesciences Corporation',
            'SYK': 'Stryker Corporation',
            'MDT': 'Medtronic plc',
            'JNJ': 'Johnson & Johnson',
            'UNH': 'UnitedHealth Group Incorporated'
        }
        
        results = []
        query_upper = query.upper()
        
        # Search by exact symbol match first
        if query_upper in popular_stocks:
            symbol = query_upper
            company_name = popular_stocks[symbol]
            
            # Try to get current price to verify the stock exists
            try:
                ticker = yf.Ticker(symbol)
                hist = ticker.history(period="1d")
                if not hist.empty:
                    current_price = hist['Close'].iloc[-1]
                    results.append({
                        "symbol": symbol,
                        "name": company_name,
                        "price": round(current_price, 2),
                        "currency": "USD",
                        "exchange": "NASDAQ" if symbol in ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA'] else "NYSE"
                    })
            except:
                pass
        
        # Search by partial symbol match
        for symbol, company_name in popular_stocks.items():
            if query_upper in symbol and symbol != query_upper:
                try:
                    ticker = yf.Ticker(symbol)
                    hist = ticker.history(period="1d")
                    if not hist.empty:
                        current_price = hist['Close'].iloc[-1]
                        results.append({
                            "symbol": symbol,
                            "name": company_name,
                            "price": round(current_price, 2),
                            "currency": "USD",
                            "exchange": "NASDAQ" if symbol in ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA'] else "NYSE"
                        })
                except:
                    pass
        
        # Search by company name
        for symbol, company_name in popular_stocks.items():
            if query.lower() in company_name.lower() and len(results) < limit:
                try:
                    ticker = yf.Ticker(symbol)
                    hist = ticker.history(period="1d")
                    if not hist.empty:
                        current_price = hist['Close'].iloc[-1]
                        # Check if already added
                        if not any(r['symbol'] == symbol for r in results):
                            results.append({
                                "symbol": symbol,
                                "name": company_name,
                                "price": round(current_price, 2),
                                "currency": "USD",
                                "exchange": "NASDAQ" if symbol in ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA'] else "NYSE"
                            })
                except:
                    pass
        
        # Limit results
        results = results[:limit]

        return results
        
    except Exception as e:
        logger.error(f"❌ Error searching stocks for {query}: {e}")
        return []

def get_popular_stocks() -> List[Dict[str, Any]]:
    """
    Get a list of popular stocks
    
    Returns:
        List of popular stock information
    """
    popular_symbols = [
        'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'BRK-B',
        'UNH', 'JNJ', 'V', 'PG', 'JPM', 'HD', 'MA', 'DIS', 'PYPL', 'ADBE',
        'CRM', 'NFLX', 'INTC', 'AMD', 'CSCO', 'ORCL', 'IBM', 'QCOM', 'TXN',
        'AVGO', 'COST', 'PEP', 'KO', 'WMT', 'BAC', 'XOM', 'CVX', 'ABBV',
        'LLY', 'TMO', 'ACN', 'DHR', 'VZ', 'T', 'CMCSA', 'NEE', 'SO', 'DUK'
    ]
    
    results = []
    for symbol in popular_symbols[:20]:  # Limit to top 20
        try:
            ticker = yf.Ticker(symbol)
            hist = ticker.history(period="1d")
            if not hist.empty:
                current_price = hist['Close'].iloc[-1]
                info = ticker.info
                company_name = info.get('longName', symbol)
                
                results.append({
                    "symbol": symbol,
                    "name": company_name,
                    "price": round(current_price, 2),
                    "currency": "USD",
                    "exchange": info.get('exchange', 'NASDAQ')
                })
        except:
            continue
    
    return results
