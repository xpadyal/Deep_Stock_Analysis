"""
FastAPI API for Stock Research Agent
Contains endpoints and business logic
"""

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional
import re
from agents import ResearchAgent
from langchain_core.messages import HumanMessage, AIMessage
from models.model import (
    ResearchRequest, ResearchResponse, StreamEvent,
    BatchResearchRequest, BatchResearchResponse, ToolsResponse, AgentInfo,
    MessageResponse, BatchResearchResult, SearchResult, SearchResponse,
    TechnicalAnalysisRequest, TechnicalAnalysisResponse, TechnicalChatRequest, TechnicalChatResponse
)
from datetime import datetime
# Add this after line 9
from agents.technical_agent import TechnicalAnalysisAgent
from services.stock_search import search_stocks as search_stocks_func, get_popular_stocks
from .portfolio_apis import portfolio_router
from .live_prices_api import live_prices_router
from .auth import auth_router, create_auth_tables
from agents.technical_chat_agent import TechnicalChatAgent

# Initialize FastAPI app
app = FastAPI(
    title="Stock Research Agent API",
    description="API for AI-powered stock market research using LangGraph and Tavily",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(portfolio_router)
app.include_router(live_prices_router)
app.include_router(auth_router)

# Note: WebSocket support removed - using REST API polling for live prices

# Startup event to start the background price updater
@app.on_event("startup")
async def startup_event():
    """Start background tasks on application startup"""
    import asyncio
    # Create auth tables
    create_auth_tables()
    # Note: finnhub_stream removed - WebSocket updates now handled differently

# Initialize the research agent
# Initialize the research agent lazily
research_agent = None

def get_research_agent():
    """Get or create the research agent"""
    global research_agent
    if research_agent is None:
        research_agent = ResearchAgent()
    return research_agent

# Initialize the technical analysis agent lazily
technical_agent = None
def get_technical_agent():
    """Get or create the technical analysis agent"""
    global technical_agent
    if technical_agent is None:
        technical_agent = TechnicalAnalysisAgent()
    return technical_agent

# API Endpoints with Business Logic

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "status": "ok",
        "message": "Stock Research Agent API is running"
    }

@app.post("/research", response_model=ResearchResponse)
async def research_stock(request: ResearchRequest):
    """
    Research a stock topic using comprehensive multi-agent analysis
    
    Args:
        request: Research request containing topic and optional parameters
        
    Returns:
        Comprehensive research results with messages and sources
    """
    try:

        from agents.comprehensive_agent import get_comprehensive_agent

        # Get comprehensive analysis agent
        agent = get_comprehensive_agent()

        # Run comprehensive analysis (research + financial + synthesis)
        result = agent.run_comprehensive_analysis(request.topic, include_synthesis=True)

        # Format the response using MessageResponse models
        formatted_messages = []
        tool_sources = []  # Store sources from tool messages
        
        print(f"🔍 Backend: Processing {len(result.get('messages', []))} messages...")
        
        for i, message in enumerate(result["messages"]):

            if hasattr(message, 'content'):
                message_type = message.__class__.__name__
                sources = None

                # Check if this message has sources attached (from our agent fix)
                if hasattr(message, 'sources') and message.sources:

                    sources = []
                    for j, source in enumerate(message.sources):
                        print(f"🔗 Backend: Source {j}: {source.get('title', 'No title')}")
                        sources.append({
                            "title": source.get('title', ''),
                            "url": source.get('url', ''),
                            "source": source.get('source', ''),
                            "relevance_score": source.get('relevance_score', 0.0)
                        })
                
                # Check if this is a tool message with sources in content
                elif message_type == "ToolMessage":
                    try:
                        import json
                        if isinstance(message.content, str) and message.content.startswith('['):
                            content_data = json.loads(message.content)
                            if isinstance(content_data, list):
                                sources = []
                                for source in content_data:
                                    sources.append({
                                        "title": source.get('title', ''),
                                        "url": source.get('url', ''),
                                        "source": source.get('source', ''),
                                        "relevance_score": source.get('relevance_score', 0.0)
                                    })
                                tool_sources.extend(sources)  # Store for later attachment
                    except (json.JSONDecodeError, TypeError):
                        pass
                
                formatted_messages.append(MessageResponse(
                    type=message_type,
                    content=message.content,
                    timestamp=None,
                    sources=sources
                ))
            else:
                formatted_messages.append(MessageResponse(
                    type="unknown",
                    content=str(message),
                    timestamp=None
                ))
        
        # If we have tool sources but no AI message has sources, attach to the last AI message
        if tool_sources:

            for msg in reversed(formatted_messages):
                if msg.type == "AIMessage" and not msg.sources:
                    msg.sources = tool_sources

                    break
        
        # Count total sources in response
        total_sources = 0
        for msg in formatted_messages:
            if msg.sources:
                total_sources += len(msg.sources)

        response = ResearchResponse(
            topic=request.topic,
            messages=formatted_messages,
            status="completed",
            iterations_completed=1
        )

        # Test JSON serialization to ensure Next.js can handle it
        try:
            import json
            response_dict = response.dict()
            test_serialization = json.dumps(response_dict, ensure_ascii=False)

            # Check for potential problematic characters
            if len(test_serialization) > 50000:
                print(f"⚠️  Large response detected ({len(test_serialization)} chars)")

            # Clean any potential problematic characters
            for i, msg in enumerate(response.messages):
                if hasattr(msg, 'content') and msg.content:
                    # Remove null bytes and other problematic characters
                    cleaned_content = msg.content.replace('\x00', '').replace('\r\n', '\n')
                    if cleaned_content != msg.content:
                        print(f"🧹 Cleaned message {i} content")
                        msg.content = cleaned_content
                        
        except Exception as json_error:
            print(f"❌ JSON serialization failed: {json_error}")
            # Try to identify the problematic field
            try:
                json.dumps(response.topic)
                print("✅ Topic serializes OK")
            except:
                print("❌ Topic serialization failed")

            try:
                json.dumps(response.status)
                print("✅ Status serializes OK")
            except:
                print("❌ Status serialization failed")

            try:
                json.dumps(response.iterations_completed)
                print("✅ Iterations completed serializes OK")
            except:
                print("❌ Iterations completed serialization failed")

            for i, msg in enumerate(response.messages):
                try:
                    json.dumps(msg.dict())
                    print(f"✅ Message {i} serializes OK")
                except Exception as msg_error:
                    print(f"❌ Message {i} serialization failed: {msg_error}")

        # Add response headers to prevent connection issues
        from fastapi import Response
        return response
        
    except Exception as e:
        print(f"❌ Backend: Research failed with error: {str(e)}")
        print(f"❌ Backend: Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        
        raise HTTPException(
            status_code=500,
            detail=f"Research failed: {str(e)}"
        )

@app.post("/research/batch", response_model=BatchResearchResponse)
async def batch_research(request: BatchResearchRequest):
    """
    Research multiple topics in batch
    
    Args:
        request: Batch research request containing list of topics
        
    Returns:
        Batch research results
    """
    try:
        agent = get_research_agent()
        results = []
        successful = 0
        failed = 0
        
        for topic in request.topics:
            try:
                result = agent.run(topic)
                
                # Format messages
                formatted_messages = []
                for message in result["messages"]:
                    if hasattr(message, 'content'):
                        formatted_messages.append(MessageResponse(
                            type=message.__class__.__name__,
                            content=message.content,
                            timestamp=None
                        ))
                    else:
                        formatted_messages.append(MessageResponse(
                            type="unknown",
                            content=str(message),
                            timestamp=None
                        ))
                
                results.append(BatchResearchResult(
                    topic=topic,
                    status="completed",
                    messages=formatted_messages
                ))
                successful += 1
                
            except Exception as e:
                results.append(BatchResearchResult(
                    topic=topic,
                    status="failed",
                    error=str(e)
                ))
                failed += 1
        
        return BatchResearchResponse(
            total_topics=len(request.topics),
            successful=successful,
            failed=failed,
            results=results
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Batch research failed: {str(e)}"
        )

@app.get("/tools", response_model=ToolsResponse)
async def get_tools():
    """Get available tools"""
    return ToolsResponse(
        tools=[
            {
                "name": "search_stock_news",
                "description": "Search for stock-related news and market updates",
                "parameters": {
                    "query": "Search query string",
                    "num_results": "Number of results to return (default: 5)"
                }
            }
        ]
    )

@app.get("/agent/info", response_model=AgentInfo)
async def get_agent_info():
    """Get agent information"""
    return AgentInfo(
        agent_type="LangGraph Research Agent",
        llm_model="llama-3.1-8b-instant",
        search_engine="Tavily",
        capabilities=[
            "Real-time news search",
            "Market analysis",
            "Trend identification",
            "Source attribution"
        ],
        workflow=[
            "Receive research topic",
            "Search for relevant news",
            "Analyze and synthesize information",
            "Provide comprehensive analysis"
        ]
    )

@app.post("/search", response_model=SearchResponse)
async def search_news(query: str, num_results: int = 5):
    """
    Search for news articles
    
    Args:
        query: Search query
        num_results: Number of results to return
        
    Returns:
        Search results
    """
    try:
        from utils.tools import search_stock_news
        results = search_stock_news.invoke({"query": query, "num_results": num_results})
        
        # Format results
        formatted_results = []
        for result in results:
            formatted_results.append(SearchResult(
                title=result.get("title", ""),
                url=result.get("url", ""),
                snippet=result.get("content", ""),
                published_date=result.get("published_date"),
                source=result.get("source", ""),
                relevance_score=result.get("score", 0.0)
            ))
        
        return SearchResponse(
            query=query,
            results=formatted_results,
            total_results=len(formatted_results),
            search_time=0.0  # Could be implemented with timing
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Search failed: {str(e)}"
        )

# Chart Data Endpoint
from utils.cache import cached, get_cache_ttl

@cached(ttl_seconds=get_cache_ttl('chart_data'), key_prefix="chart_data")
def _get_chart_data_cached(symbol: str, period: str) -> dict:
    """Internal cached function for chart data"""
    import yfinance as yf, numpy as np, pandas as pd, logging
    logger = logging.getLogger(__name__)

    ticker = yf.Ticker(symbol)
    hist = ticker.history(period=period)
    if hist.empty:
        raise HTTPException(status_code=404, detail=f"No data found for symbol: {symbol}")

    # Calculate all technical indicators (same logic as technical_tools.py)
    close_prices = hist['Close']
    high_prices = hist['High']
    low_prices = hist['Low']
    volume = hist['Volume']
    
    # Moving Averages
    hist['SMA_20'] = close_prices.rolling(window=20).mean()
    hist['SMA_50'] = close_prices.rolling(window=50).mean()
    hist['SMA_200'] = close_prices.rolling(window=200).mean()
    hist['EMA_12'] = close_prices.ewm(span=12).mean()
    hist['EMA_26'] = close_prices.ewm(span=26).mean()
    hist['EMA_50'] = close_prices.ewm(span=50).mean()
    
    # RSI
    delta = close_prices.diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    hist['RSI'] = 100 - (100 / (1 + rs))
    
    # MACD
    exp1 = close_prices.ewm(span=12).mean()
    exp2 = close_prices.ewm(span=26).mean()
    macd = exp1 - exp2
    macd_signal = macd.ewm(span=9).mean()
    macd_histogram = macd - macd_signal
    hist['MACD'] = macd
    hist['MACD_Signal'] = macd_signal
    hist['MACD_Histogram'] = macd_histogram
    
    # Stochastic Oscillator
    low_14 = low_prices.rolling(window=14).min()
    high_14 = high_prices.rolling(window=14).max()
    k_percent = 100 * ((close_prices - low_14) / (high_14 - low_14))
    d_percent = k_percent.rolling(window=3).mean()
    hist['Stochastic_K'] = k_percent
    hist['Stochastic_D'] = d_percent
    
    # Williams %R
    hist['Williams_R'] = -100 * ((high_14 - close_prices) / (high_14 - low_14))
    
    # CCI
    typical_price = (high_prices + low_prices + close_prices) / 3
    sma_tp = typical_price.rolling(window=20).mean()
    mad = typical_price.rolling(window=20).apply(lambda x: np.mean(np.abs(x - x.mean())))
    hist['CCI'] = (typical_price - sma_tp) / (0.015 * mad)
    
    # MFI
    money_flow = typical_price * volume
    positive_flow = money_flow.where(typical_price > typical_price.shift(), 0).rolling(window=14).sum()
    negative_flow = money_flow.where(typical_price < typical_price.shift(), 0).rolling(window=14).sum()
    hist['MFI'] = 100 - (100 / (1 + positive_flow / negative_flow))
    
    # OBV
    obv = volume.copy()
    for i in range(1, len(close_prices)):
        if close_prices.iloc[i] > close_prices.iloc[i-1]:
            obv.iloc[i] = obv.iloc[i-1] + volume.iloc[i]
        elif close_prices.iloc[i] < close_prices.iloc[i-1]:
            obv.iloc[i] = obv.iloc[i-1] - volume.iloc[i]
        else:
            obv.iloc[i] = obv.iloc[i-1]
    hist['OBV'] = obv
    
    # Bollinger Bands
    bb_period = 20
    bb_std = close_prices.rolling(window=bb_period).std()
    bb_middle = close_prices.rolling(window=bb_period).mean()
    bb_upper = bb_middle + (bb_std * 2)
    bb_lower = bb_middle - (bb_std * 2)
    hist['BB_Upper'] = bb_upper
    hist['BB_Middle'] = bb_middle
    hist['BB_Lower'] = bb_lower
    
    # ADX (simplified calculation)
    tr1 = high_prices - low_prices
    tr2 = abs(high_prices - close_prices.shift())
    tr3 = abs(low_prices - close_prices.shift())
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    
    plus_dm = high_prices.diff()
    minus_dm = low_prices.diff() * -1
    plus_dm[plus_dm < 0] = 0
    minus_dm[minus_dm < 0] = 0
    
    plus_di = 100 * (plus_dm.rolling(window=14).mean() / tr.rolling(window=14).mean())
    minus_di = 100 * (minus_dm.rolling(window=14).mean() / tr.rolling(window=14).mean())
    
    dx = 100 * abs(plus_di - minus_di) / (plus_di + minus_di)
    hist['ADX'] = dx.rolling(window=14).mean()

    def safe_float(val, dec=2):
        if pd.isna(val) or np.isnan(val):
            return None
        try:
            return round(float(val), dec)
        except (ValueError, TypeError):
            return None

    chart_data = []
    for date, row in hist.iterrows():
        chart_data.append({
            'date': date.strftime('%Y-%m-%d'),
            'timestamp': int(date.timestamp()*1000),
            'open': safe_float(row['Open']),
            'high': safe_float(row['High']),
            'low': safe_float(row['Low']),
            'close': safe_float(row['Close']),
            'volume': int(row['Volume']) if not pd.isna(row['Volume']) else 0,
            # Moving Averages
            'sma_20': safe_float(row['SMA_20']),
            'sma_50': safe_float(row['SMA_50']),
            'sma_200': safe_float(row['SMA_200']),
            'ema_12': safe_float(row['EMA_12']),
            'ema_26': safe_float(row['EMA_26']),
            'ema_50': safe_float(row['EMA_50']),
            # Momentum Indicators
            'rsi': safe_float(row['RSI']),
            'macd': safe_float(row['MACD'], 4),
            'macd_signal': safe_float(row['MACD_Signal'], 4),
            'macd_histogram': safe_float(row['MACD_Histogram'], 4),
            'stochastic_k': safe_float(row['Stochastic_K']),
            'stochastic_d': safe_float(row['Stochastic_D']),
            'williams_r': safe_float(row['Williams_R']),
            'cci': safe_float(row['CCI']),
            'mfi': safe_float(row['MFI']),
            'adx': safe_float(row['ADX']),
            # Volatility Indicators
            'bb_upper': safe_float(row['BB_Upper']),
            'bb_middle': safe_float(row['BB_Middle']),
            'bb_lower': safe_float(row['BB_Lower']),
            # Volume Indicators
            'obv': safe_float(row['OBV'], 0)
        })

    current_price = safe_float(hist['Close'].iloc[-1])

    result = {
        'symbol': symbol,
        'period': period,
        'current_price': current_price,
        'chart_data': chart_data,
        'data_points': len(chart_data),
        'date_range': {
            'start': hist.index[0].strftime('%Y-%m-%d'),
            'end': hist.index[-1].strftime('%Y-%m-%d')
        }
    }

    return result

@app.get("/chart-data")
async def get_chart_data_direct(symbol: str, period: str = "1y", response: Response = None):
    """Enhanced endpoint to get chart data with all technical indicators (cached)"""
    try:
        result = _get_chart_data_cached(symbol, period)
        
        # Add cache headers
        if response:
            response.headers["Cache-Control"] = f"public, max-age={get_cache_ttl('chart_data')}"
            response.headers["X-Cache-Status"] = "cached"
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"❌ Error getting enhanced chart data for {symbol}: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get chart data: {str(e)}"
        )

# Stock Search Endpoints
@cached(ttl_seconds=get_cache_ttl('stock_search'), key_prefix="stock_search")
def _search_stocks_cached(query: str, limit: int) -> dict:
    """Internal cached function for stock search"""
    from services.stock_search import search_stocks as search_stocks_func
    
    if not query or len(query.strip()) < 1:
        return {"stocks": [], "total": 0}
    
    results = search_stocks_func(query.strip(), limit)
    
    return {
        "stocks": results,
        "total": len(results),
        "query": query
    }

@app.get("/stocks/search")
async def search_stock_symbols(query: str, limit: int = 20):
    """
    Search for stock symbols and company names (cached)
    
    Args:
        query: Search query (symbol or company name)
        limit: Maximum number of results to return
        
    Returns:
        List of matching stocks with symbol, name, and current price
    """
    try:
        return _search_stocks_cached(query, limit)
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Stock search failed: {str(e)}"
        )

@cached(ttl_seconds=get_cache_ttl('popular_stocks'), key_prefix="popular_stocks")
def _get_popular_stocks_cached() -> dict:
    """Internal cached function for popular stocks"""
    from services.stock_search import get_popular_stocks
    results = get_popular_stocks()
    
    return {
        "stocks": results,
        "total": len(results)
    }

@app.get("/stocks/popular")
async def get_popular_stock_symbols(response: Response = None):
    """
    Get list of popular stock symbols (cached)
    
    Returns:
        List of popular stocks with symbol, name, and current price
    """
    try:
        result = _get_popular_stocks_cached()
        
        # Add cache headers
        if response:
            response.headers["Cache-Control"] = f"public, max-age={get_cache_ttl('popular_stocks')}"
            response.headers["X-Cache-Status"] = "cached"
        
        return result
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get popular stocks: {str(e)}"
        )

# Get available technical indicators
@app.get("/technical-indicators/available")
async def get_available_indicators():
    """Get list of available technical indicators for selection"""
    from utils.technical_tools import AVAILABLE_INDICATORS
    return {
        "indicators": AVAILABLE_INDICATORS,
        "max_selection": 8,
        "default_indicators": ["sma_20", "sma_50", "rsi", "macd", "bollinger_bands"]
    }

# Technical Analysis Endpoint
@app.post("/technical-analysis", response_model=TechnicalAnalysisResponse)
async def technical_analysis(request: TechnicalAnalysisRequest):
    """Perform chunked technical analysis to avoid token limits"""
    """
    Perform technical analysis using sliding window chunking technique
    
    Args:
        request: Technical analysis request containing symbol and period
        
    Returns:
        Technical analysis results with trading recommendations from AI
    """
    try:
        print(f"🔍 Starting technical analysis for {request.symbol}...")
        
        # Use the technical analysis agent with llama-3.1-8b-instant
        from agents.technical_agent import TechnicalAnalysisAgent
        
        # Initialize the technical analysis agent
        technical_agent = TechnicalAnalysisAgent()
        
        # Run the technical analysis
        result = technical_agent.analyze(request.symbol, request.period)
        
        # Also get the technical indicators for the summary cards
        from utils.technical_tools import get_technical_indicators
        tech_indicators = get_technical_indicators.invoke({"symbol": request.symbol, "period": request.period})
        
        # Extract the key metrics for the frontend
        current_price = tech_indicators.get("current_price")
        rsi = tech_indicators.get("rsi") 
        macd_data = tech_indicators.get("macd", {})
        macd = macd_data.get("macd") if isinstance(macd_data, dict) else None
        volume_data = tech_indicators.get("volume", {})
        volume_ratio = volume_data.get("ratio") if isinstance(volume_data, dict) else None
        
        # Format the response using MessageResponse models
        formatted_messages = []
        for message in result["messages"]:
            formatted_messages.append(MessageResponse(
                type=message.__class__.__name__,
                content=message.content,
                timestamp=None,
                sources=None
            ))
        
        # Extract structured recommendation from the AI response
        ai_content = ""
        # Get the last AIMessage (which contains the actual analysis)
        ai_messages = [msg for msg in formatted_messages if msg.type == "AIMessage"]
        if ai_messages:
            ai_content = ai_messages[-1].content
        
        # Parse the AI response to extract structured data
        recommendation = None
        confidence_level = None
        price_target = None
        risk_level = None
        entry_point = None
        stop_loss = None
        time_horizon = None
        
        if ai_content:
            # Extract recommendation using regex patterns
            rec_match = re.search(r'\*\*RECOMMENDATION:\*\*\s*([A-Z]+)', ai_content)
            if rec_match:
                recommendation = rec_match.group(1)
            
            conf_match = re.search(r'\*\*CONFIDENCE:\*\*\s*([A-Z]+)', ai_content)
            if conf_match:
                confidence_level = conf_match.group(1)
            
            target_match = re.search(r'\*\*PRICE_TARGET:\*\*\s*([^\n]+)', ai_content)
            if target_match:
                target_str = target_match.group(1).strip()
                if target_str != "N/A" and "$" in target_str:
                    try:
                        price_target = float(target_str.replace("$", "").replace(",", ""))
                    except ValueError:
                        price_target = None
            
            risk_match = re.search(r'\*\*RISK_LEVEL:\*\*\s*([A-Z]+)', ai_content)
            if risk_match:
                risk_level = risk_match.group(1)
            
            entry_match = re.search(r'\*\*ENTRY_POINT:\*\*\s*([^\n]+)', ai_content)
            if entry_match:
                entry_str = entry_match.group(1).strip()
                if entry_str != "N/A" and "$" in entry_str:
                    try:
                        entry_point = float(entry_str.replace("$", "").replace(",", ""))
                    except ValueError:
                        entry_point = None
            
            stop_match = re.search(r'\*\*STOP_LOSS:\*\*\s*([^\n]+)', ai_content)
            if stop_match:
                stop_str = stop_match.group(1).strip()
                if stop_str != "N/A" and "$" in stop_str:
                    try:
                        stop_loss = float(stop_str.replace("$", "").replace(",", ""))
                    except ValueError:
                        stop_loss = None
            
            time_match = re.search(r'\*\*TIME_HORIZON:\*\*\s*([^\n]+)', ai_content)
            if time_match:
                time_horizon = time_match.group(1).strip()
        
        # Create the response
        response = TechnicalAnalysisResponse(
            symbol=request.symbol,
            period=request.period,
            messages=formatted_messages,
            status="completed",
            analysis_completed=True,
            recommendation=recommendation,
            confidence_level=confidence_level,
            price_target=price_target,
            risk_level=risk_level,
            entry_point=entry_point,
            stop_loss=stop_loss,
            time_horizon=time_horizon,
            # Include technical indicators for summary display
            current_price=current_price,
            rsi=rsi,
            macd=macd,
            volume_ratio=volume_ratio,
            analysis=ai_content
        )
        
        
        return response
        
    except Exception as e:
        print(f"❌ Technical analysis failed: {str(e)}")
        print(f"❌ Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Technical analysis failed: {str(e)}"
        )

# ---------------- Chat Endpoint ----------------

# Simple LLM-powered chat about the technical analysis; for demo it returns a placeholder.

@app.post("/technical-chat", response_model=TechnicalChatResponse)
async def technical_chat(request: TechnicalChatRequest):
    """Chat endpoint for asking questions about a stock's technicals.
    Currently returns a placeholder response; replace with real LLM pipeline later."""
    try:
        user_question = request.message.strip()
        if not user_question:
            raise HTTPException(status_code=400, detail="Message cannot be empty")

        agent = TechnicalChatAgent.get(request.symbol)
        reply = agent.chat(user_question)

        return TechnicalChatResponse(symbol=request.symbol, reply=reply)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

# Cache Management Endpoints
@app.get("/cache/stats")
async def get_cache_stats():
    """Get cache statistics for monitoring"""
    from utils.cache import cache
    return {
        "cache_stats": cache.stats(),
        "cache_configs": {
            "live_prices": f"{get_cache_ttl('live_prices')}s",
            "chart_data": f"{get_cache_ttl('chart_data')}s", 
            "popular_stocks": f"{get_cache_ttl('popular_stocks')}s",
            "technical_analysis": f"{get_cache_ttl('technical_analysis')}s",
            "stock_search": f"{get_cache_ttl('stock_search')}s"
        }
    }

@app.post("/cache/clear")
async def clear_cache():
    """Clear all cache entries (admin endpoint)"""
    from utils.cache import cache
    cache.clear()
    return {"message": "Cache cleared successfully"}

@app.post("/cache/invalidate/{pattern}")
async def invalidate_cache_pattern_endpoint(pattern: str):
    """Invalidate cache entries matching a pattern"""
    from utils.cache import invalidate_cache_pattern
    invalidate_cache_pattern(pattern)
    return {"message": f"Cache entries matching '{pattern}' invalidated"}
