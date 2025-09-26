"""
Comprehensive Analysis Agent
Orchestrates multiple specialized agents for complete investment analysis
"""

import os
from typing import Dict, Any
from dotenv import load_dotenv
from .agents import ResearchAgent
from .financial_agent import FinancialStatementsAgent
from .results_synthesizer import ResultsSynthesizer

load_dotenv()

class ComprehensiveAgent:
    """Orchestrates multiple analysis agents for comprehensive investment analysis"""
    
    def __init__(self):
        """Initialize the comprehensive analysis agent"""
        self.research_agent = ResearchAgent()
        self.financial_agent = FinancialStatementsAgent()
        self.synthesizer = ResultsSynthesizer()
    
    def run_comprehensive_analysis(self, symbol: str, include_synthesis: bool = True) -> Dict[str, Any]:
        """
        Run comprehensive analysis using multiple agents sequentially
        
        Args:
            symbol: Stock symbol to analyze
            include_synthesis: Whether to synthesize results into unified report
            
        Returns:
            Comprehensive analysis results
        """

        try:
            # Step 1: Extract clean symbol from topic
            clean_symbol = self._extract_symbol(symbol)

            # Step 2: Run Research Agent (news, technical, peer comparison)

            research_results = self.research_agent.run(clean_symbol)
            
            if "error" in research_results:
                return {"error": f"Research analysis failed: {research_results['error']}"}
            
            # Step 3: Run Financial Statements Agent

            financial_results = self.financial_agent.run(clean_symbol)
            
            if "error" in financial_results:
                return {"error": f"Financial analysis failed: {financial_results['error']}"}
            
            # Step 4: Synthesize results (if requested)
            if include_synthesis:

                synthesized_results = self.synthesizer.synthesize_comprehensive_analysis(
                    clean_symbol, research_results, financial_results
                )
                
                # Return ALL THREE analyses separately for frontend display
                all_messages = []
                
                # Add research messages (with sources)
                if "messages" in research_results:
                    for msg in research_results["messages"]:
                        if hasattr(msg, 'content') and len(msg.content) > 50:  # Only meaningful messages
                            all_messages.append(msg)
                
                # Add financial messages
                if "messages" in financial_results:
                    for msg in financial_results["messages"]:
                        if hasattr(msg, 'content') and len(msg.content) > 50:  # Only meaningful messages
                            all_messages.append(msg)
                
                # Add synthesized messages
                if "messages" in synthesized_results:
                    for msg in synthesized_results["messages"]:
                        if hasattr(msg, 'content') and len(msg.content) > 50:  # Only meaningful messages
                            all_messages.append(msg)
                
                # Return comprehensive results with all analyses
                comprehensive_results = {
                    "symbol": clean_symbol,
                    "analysis_type": "comprehensive_multi_agent_separated",
                    "messages": all_messages,
                    "component_analyses": {
                        "research": research_results,
                        "financial": financial_results,
                        "synthesis": synthesized_results
                    },
                    "metadata": {
                        "agents_used": ["ResearchAgent", "FinancialStatementsAgent", "ResultsSynthesizer"],
                        "analysis_breakdown": {
                            "research_messages": len([m for m in research_results.get("messages", []) if hasattr(m, 'content')]),
                            "financial_messages": len([m for m in financial_results.get("messages", []) if hasattr(m, 'content')]),
                            "synthesis_messages": len([m for m in synthesized_results.get("messages", []) if hasattr(m, 'content')])
                        },
                        "data_sources": self._compile_data_sources(research_results, financial_results)
                    },
                    "status": "completed"
                }

                print(f"📊 Total messages: {len(all_messages)} (Research: {len(research_results.get('messages', []))}, Financial: {len(financial_results.get('messages', []))}, Synthesis: {len(synthesized_results.get('messages', []))})")
                return comprehensive_results
            
            else:
                # Return separate results without synthesis
                return {
                    "symbol": clean_symbol,
                    "analysis_type": "multi_agent_separate", 
                    "research_analysis": research_results,
                    "financial_analysis": financial_results,
                    "status": "completed"
                }
        
        except Exception as e:

            return {"error": f"Comprehensive analysis failed: {str(e)}"}
    
    def run_research_only(self, symbol: str) -> Dict[str, Any]:
        """Run only research and technical analysis (backward compatibility)"""
        clean_symbol = self._extract_symbol(symbol)
        return self.research_agent.run(clean_symbol)
    
    def run_financial_only(self, symbol: str) -> Dict[str, Any]:
        """Run only financial statements analysis"""
        clean_symbol = self._extract_symbol(symbol)
        return self.financial_agent.run(clean_symbol)
    
    def _extract_symbol(self, topic: str) -> str:
        """Extract clean stock symbol from topic"""
        import re
        
        # Company name to symbol mapping for common companies
        company_to_symbol = {
            'apple': 'AAPL',
            'microsoft': 'MSFT', 
            'google': 'GOOGL',
            'alphabet': 'GOOGL',
            'amazon': 'AMZN',
            'tesla': 'TSLA',
            'meta': 'META',
            'facebook': 'META',
            'nvidia': 'NVDA',
            'netflix': 'NFLX',
            'spotify': 'SPOT',
            'uber': 'UBER',
            'airbnb': 'ABNB',
            'paypal': 'PYPL',
            'salesforce': 'CRM',
            'adobe': 'ADBE',
            'intel': 'INTC',
            'amd': 'AMD',
            'oracle': 'ORCL',
            'ibm': 'IBM',
            'coinbase': 'COIN',
            'palantir': 'PLTR',
            'snowflake': 'SNOW'
        }
        
        # First try to find a known stock symbol (1-5 uppercase letters)
        symbol_match = re.search(r'\b([A-Z]{1,5})\b', topic)
        if symbol_match:
            return symbol_match.group(1)
        
        # Look for company names in the topic
        topic_lower = topic.lower()
        for company, stock_symbol in company_to_symbol.items():
            if company in topic_lower:
                return stock_symbol
        
        # Fallback: use first word and uppercase it
        return topic.split()[0].upper()
    
    def _compile_data_sources(self, research_results: Dict[str, Any], 
                            financial_results: Dict[str, Any]) -> Dict[str, Any]:
        """Compile all data sources used across agents"""
        data_sources = {
            "research_sources": [],
            "financial_sources": [],
            "total_sources": 0
        }
        
        try:
            # Extract research data sources
            if "metadata" in research_results and "data_sources" in research_results["metadata"]:
                research_sources = research_results["metadata"]["data_sources"]
                data_sources["research_sources"] = list(research_sources.keys())
            
            # Extract financial data sources
            if "financial_data" in financial_results:
                data_sources["financial_sources"] = ["yfinance Financial Statements", "yfinance Company Info", "yfinance Dividend Data"]
            
            # Count total sources
            data_sources["total_sources"] = len(data_sources["research_sources"]) + len(data_sources["financial_sources"])
            
        except Exception as e:
            data_sources["compilation_error"] = str(e)
        
        return data_sources

# For backward compatibility, create a function that can be used by the existing API
def get_comprehensive_agent():
    """Get the comprehensive analysis agent (for API compatibility)"""
    return ComprehensiveAgent()
