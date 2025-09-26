# technical_agent.py
import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.messages import HumanMessage, AIMessage
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph.message import add_messages
from utils.technical_tools import technical_tools

load_dotenv()

class TechnicalAnalysisState(TypedDict):
    messages: Annotated[list, add_messages]
    symbol: str
    period: str

class TechnicalAnalysisAgent:
    def __init__(self):
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key:
            raise ValueError("GROQ_API_KEY not found in environment variables")
        
        self.llm = ChatGroq(model="llama-3.1-8b-instant", api_key=groq_api_key)
        self.llm_with_tools = self.llm.bind_tools(technical_tools)
        self.graph = self._build_graph()
    
    def _build_graph(self):
        workflow = StateGraph(TechnicalAnalysisState)
        tools_node = ToolNode(tools=technical_tools)
        workflow.add_node("tools", tools_node)
        workflow.add_node("analyst", self._analyst_node)
        workflow.add_conditional_edges("analyst", tools_condition)
        workflow.add_edge("tools", "analyst")
        workflow.set_entry_point("analyst")
        return workflow.compile()
    
    def _analyst_node(self, state: TechnicalAnalysisState):
        return {"messages": [self.llm_with_tools.invoke(state["messages"])]}
    
    def analyze(self, symbol: str, period: str = "1y"):
        """Perform technical analysis on a stock symbol with specified period"""
        system_prompt = f"""You are a technical analyst. Analyze {symbol} for {period} period.

TOOLS: Call these 3 tools in order:
1. get_stock_price({{"symbol": "{symbol}"}})
2. get_technical_indicators({{"symbol": "{symbol}", "period": "{period}"}})
3. get_price_history({{"symbol": "{symbol}", "period": "{period}"}})

ANALYSIS: After getting data, provide:
- Price action vs moving averages
- RSI, MACD, Bollinger Bands analysis
- Trend analysis (short/medium/long-term)
- Support/resistance levels
- Volume analysis
- Trading recommendation

FINAL SUMMARY:
**RECOMMENDATION:** [BUY/SELL/HOLD]
**CONFIDENCE:** [HIGH/MEDIUM/LOW]
**PRICE_TARGET:** [price or N/A]
**RISK_LEVEL:** [HIGH/MEDIUM/LOW]
**ENTRY_POINT:** [price or N/A]
**STOP_LOSS:** [price or N/A]
**TIME_HORIZON:** [timeframe or N/A]"""
        
        initial_state = {
            "messages": [
                HumanMessage(content=system_prompt),
                HumanMessage(content=f"Analyze {symbol} for {period}. Call the 3 tools in order, then provide analysis.")
            ],
            "symbol": symbol,
            "period": period
        }
        return self.graph.invoke(initial_state)