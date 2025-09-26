from pydantic import BaseModel
from typing import List, Annotated, Dict, Any, Optional
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages
from datetime import datetime

# LangGraph State Models
class ResearchState(BaseModel):
    """State for the research agent using Pydantic with LangGraph message handling"""
    messages: Annotated[List[BaseMessage], add_messages] = []
    research_topic: str = ""

# API Request Models
class ResearchRequest(BaseModel):
    """Request model for research queries"""
    topic: str
    max_iterations: Optional[int] = 3
    include_streaming: Optional[bool] = False

class BatchResearchRequest(BaseModel):
    """Request model for batch research"""
    topics: List[str]
    max_iterations: Optional[int] = 3

# API Response Models
class MessageResponse(BaseModel):
    """Individual message response model"""
    type: str
    content: str
    timestamp: Optional[str] = None
    sources: Optional[List[Dict[str, Any]]] = None

class ResearchResponse(BaseModel):
    """Response model for research results"""
    topic: str
    messages: List[MessageResponse]
    status: str
    iterations_completed: int

class StreamEvent(BaseModel):
    """Model for streaming events"""
    event_type: str
    node_name: str
    data: Dict[str, Any]
    timestamp: str

class BatchResearchResult(BaseModel):
    """Individual result in batch research"""
    topic: str
    status: str
    messages: Optional[List[MessageResponse]] = None
    error: Optional[str] = None

class BatchResearchResponse(BaseModel):
    """Response model for batch research"""
    total_topics: int
    successful: int
    failed: int
    results: List[BatchResearchResult]

# Tool Models
class ToolParameter(BaseModel):
    """Tool parameter description"""
    name: str
    description: str
    type: str
    required: bool = True

class ToolInfo(BaseModel):
    """Tool information model"""
    name: str
    description: str
    parameters: Dict[str, str]

class ToolsResponse(BaseModel):
    """Response model for available tools"""
    tools: List[ToolInfo]

# Agent Information Models
class AgentCapability(BaseModel):
    """Agent capability model"""
    name: str
    description: str

class AgentWorkflow(BaseModel):
    """Agent workflow step model"""
    step: str
    description: str

class AgentInfo(BaseModel):
    """Agent information model"""
    agent_type: str
    llm_model: str
    search_engine: str
    capabilities: List[str]
    workflow: List[str]

# Error Models
class ErrorResponse(BaseModel):
    """Error response model"""
    error: str
    detail: str
    timestamp: str

# Search Models
class SearchResult(BaseModel):
    """Individual search result model"""
    title: str
    url: str
    snippet: str
    published_date: Optional[str] = None
    source: Optional[str] = None
    relevance_score: Optional[float] = None

class SearchResponse(BaseModel):
    """Search response model"""
    query: str
    results: List[SearchResult]
    total_results: int
    search_time: float

# Add these models to model.py

class TechnicalAnalysisRequest(BaseModel):
    """Technical analysis request model"""
    symbol: str
    period: Optional[str] = "1y"  # 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max
    selected_indicators: Optional[List[str]] = None  # List of selected technical indicators (max 8)

class TechnicalAnalysisResponse(BaseModel):
    """Technical analysis response model"""
    symbol: str
    period: str
    messages: List[MessageResponse]
    status: str
    analysis_completed: bool
    recommendation: Optional[str] = None  # BUY/SELL/HOLD
    confidence_level: Optional[str] = None  # High/Medium/Low
    price_target: Optional[float] = None
    risk_level: Optional[str] = None  # Low/Medium/High
    entry_point: Optional[float] = None
    stop_loss: Optional[float] = None
    time_horizon: Optional[str] = None
    # Technical indicator summary fields for frontend display
    current_price: Optional[float] = None
    rsi: Optional[float] = None
    macd: Optional[float] = None
    volume_ratio: Optional[float] = None
    analysis: Optional[str] = None  # AI analysis text

# --- Technical Chat Models ---

class TechnicalChatRequest(BaseModel):
    """Chat request with the technical analysis assistant"""
    symbol: str
    message: str

class TechnicalChatResponse(BaseModel):
    """Chat response from the assistant"""
    symbol: str
    reply: str

# Portfolio Management Models

class Portfolio(BaseModel):
    """Portfolio model"""
    id: Optional[int] = None
    user_id: str  # Will be implemented when we add authentication
    name: str
    description: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_default: bool = False
    currency: str = "USD"

class Position(BaseModel):
    """Position model for individual stock holdings"""
    id: Optional[int] = None
    portfolio_id: int
    symbol: str
    quantity: float
    average_price: float
    current_price: Optional[float] = None
    total_value: Optional[float] = None
    unrealized_pnl: Optional[float] = None
    unrealized_pnl_percent: Optional[float] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class Transaction(BaseModel):
    """Transaction model for buy/sell operations"""
    id: Optional[int] = None
    portfolio_id: int
    symbol: str
    transaction_type: str  # BUY, SELL, DIVIDEND, SPLIT
    quantity: float
    price: float
    fees: Optional[float] = 0.0
    total_amount: float
    transaction_date: datetime
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

class PortfolioPerformance(BaseModel):
    """Portfolio performance metrics"""
    portfolio_id: int
    total_value: float
    total_cost: float
    total_pnl: float
    total_pnl_percent: float
    day_change: float
    day_change_percent: float
    week_change: float
    week_change_percent: float
    month_change: float
    month_change_percent: float
    year_change: float
    year_change_percent: float
    calculated_at: datetime

class PortfolioAnalytics(BaseModel):
    """Advanced portfolio analytics"""
    portfolio_id: int
    sharpe_ratio: Optional[float] = None
    beta: Optional[float] = None
    alpha: Optional[float] = None
    volatility: Optional[float] = None
    max_drawdown: Optional[float] = None
    diversification_ratio: Optional[float] = None
    sector_allocation: Dict[str, float] = {}
    calculated_at: datetime

# Request Models for Portfolio Management

class CreatePortfolioRequest(BaseModel):
    """Request to create a new portfolio"""
    name: str
    description: Optional[str] = None
    currency: str = "USD"

class UpdatePortfolioRequest(BaseModel):
    """Request to update a portfolio"""
    name: Optional[str] = None
    description: Optional[str] = None
    currency: Optional[str] = None

class AddTransactionRequest(BaseModel):
    """Request to add a transaction"""
    portfolio_id: int
    symbol: str
    transaction_type: str  # BUY, SELL
    quantity: float
    price: float
    fees: Optional[float] = 0.0
    transaction_date: Optional[datetime] = None
    notes: Optional[str] = None

class UpdatePositionRequest(BaseModel):
    """Request to update a position"""
    symbol: str
    quantity: Optional[float] = None
    average_price: Optional[float] = None

# Response Models for Portfolio Management

class PortfolioSummary(BaseModel):
    """Portfolio summary with key metrics"""
    portfolio: Portfolio
    positions_count: int
    total_value: float
    total_cost: float
    total_pnl: float
    total_pnl_percent: float
    day_change: float
    day_change_percent: float

class PositionWithMetrics(BaseModel):
    """Position with calculated metrics"""
    position: Position
    day_change: float
    day_change_percent: float
    allocation_percent: float

class PortfolioDetails(BaseModel):
    """Detailed portfolio information"""
    portfolio: Portfolio
    positions: List[PositionWithMetrics]
    performance: PortfolioPerformance
    recent_transactions: List[Transaction]
    analytics: Optional[PortfolioAnalytics] = None

class TransactionHistory(BaseModel):
    """Transaction history response"""
    transactions: List[Transaction]
    total_count: int
    page: int
    page_size: int
    total_pages: int

class PortfolioListResponse(BaseModel):
    """Response for portfolio list"""
    portfolios: List[PortfolioSummary]
    total_count: int

class PortfolioComparison(BaseModel):
    """Portfolio comparison data"""
    portfolios: List[PortfolioSummary]
    benchmark_performance: Optional[Dict[str, float]] = None
    comparison_metrics: Dict[str, Any] = {}
