"""
Results Synthesizer
Combines outputs from multiple analysis agents into unified comprehensive report
"""

import os
from typing import Dict, Any, List
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage

load_dotenv()

class ResultsSynthesizer:
    """Combines insights from multiple analysis agents"""
    
    def __init__(self):
        """Initialize the results synthesizer"""
        self.llm = ChatGroq(
            temperature=0.1,
            model_name="llama-3.1-8b-instant",
            groq_api_key=os.getenv("GROQ_API_KEY")
        )
    
    def synthesize_comprehensive_analysis(self, symbol: str, research_results: Dict[str, Any], 
                                        financial_results: Dict[str, Any]) -> Dict[str, Any]:
        """
        Synthesize research and financial analysis into unified comprehensive report
        
        Args:
            symbol: Stock symbol
            research_results: Results from ResearchAgent
            financial_results: Results from FinancialStatementsAgent
            
        Returns:
            Unified comprehensive analysis
        """

        # Extract key content from both analyses
        research_content = self._extract_analysis_content(research_results)
        financial_content = self._extract_analysis_content(financial_results)
        
        # Create synthesis prompt
        synthesis_prompt = f"""You are a senior investment analyst tasked with creating a unified comprehensive investment analysis. You have received detailed analysis from two specialist teams:

1. **RESEARCH & TECHNICAL ANALYSIS TEAM** provided:
- Market sentiment and news analysis
- Technical indicators and price action
- Peer comparison and sector positioning
- Trading recommendations

2. **FINANCIAL STATEMENTS ANALYSIS TEAM** provided:
- Comprehensive financial statement analysis
- Financial ratios and health metrics
- Growth trends and sustainability
- Dividend analysis and capital allocation

## RESEARCH & TECHNICAL ANALYSIS:
{research_content}

## FINANCIAL STATEMENTS ANALYSIS:
{financial_content}

**YOUR TASK:** Create a unified, comprehensive investment analysis that:
1. Synthesizes insights from both teams
2. Identifies alignment and conflicts between technical and fundamental signals
3. Provides a holistic investment perspective
4. Gives actionable investment recommendations

**OUTPUT FORMAT:** Use the following structure with markdown formatting:

# Comprehensive Investment Analysis: {symbol}

## Executive Summary
- **Investment Thesis**: Unified perspective combining technical and fundamental analysis
- **Key Insights**: Most important findings from both analyses
- **Recommendation**: Buy/Hold/Sell with confidence level
- **Time Horizon**: Short-term vs long-term outlook
- **Risk Assessment**: Key risks and mitigating factors

## Technical vs Fundamental Alignment
- **Areas of Agreement**: Where technical and fundamental signals align
- **Conflicting Signals**: Where analyses diverge and why
- **Signal Strength**: Which signals are stronger and more reliable
- **Market Timing**: Optimal entry/exit timing considerations

## Comprehensive Investment Case

### Bull Case (Upside Scenario)
- Technical factors supporting upside
- Fundamental drivers for growth
- Catalysts and trigger events
- Upside price targets with rationale

### Bear Case (Downside Scenario)  
- Technical warning signs
- Fundamental concerns and risks
- Potential negative catalysts
- Downside protection levels

### Base Case (Most Likely Scenario)
- Balanced view incorporating both analyses
- Expected performance range
- Key factors to monitor
- Probability-weighted outcomes

## Actionable Investment Strategy

### Entry Strategy
- **Optimal Entry Points**: Based on technical levels and fundamental value
- **Position Sizing**: Risk-adjusted position recommendations
- **Timing Considerations**: Short-term vs long-term entry strategies

### Risk Management
- **Stop Loss Levels**: Technical and fundamental-based exit points
- **Position Monitoring**: Key metrics and signals to watch
- **Hedging Strategies**: Options or portfolio hedges if needed

### Exit Strategy
- **Profit Taking Levels**: Technical resistance and fundamental targets
- **Hold vs Sell Criteria**: Conditions for maintaining position
- **Rebalancing Triggers**: When to adjust position size

## Key Metrics Dashboard
Create a monitoring dashboard with the most critical metrics from both analyses:

### Technical Indicators to Monitor
- [List 3-5 most important technical indicators]

### Fundamental Metrics to Track
- [List 3-5 most important financial metrics]

### Market Context Factors
- [List 3-5 broader market/sector factors]

## Conclusion & Next Steps
- **Final Recommendation**: Clear investment action with reasoning
- **Confidence Level**: High/Medium/Low with justification
- **Review Timeline**: When to reassess the investment thesis
- **Key Catalysts**: Upcoming events or data that could change the outlook

**REQUIREMENTS:**
- Integrate insights from both analyses seamlessly
- Resolve conflicts between technical and fundamental views
- Provide specific, actionable recommendations
- Use data and metrics from both sources
- Maintain objectivity and balanced perspective
- Use markdown formatting for clear structure
"""

        # Generate synthesized analysis

        ai_response = self.llm.invoke([HumanMessage(content=synthesis_prompt)])
        
        # Extract sources from research results
        research_sources = []
        if "messages" in research_results:
            for message in research_results["messages"]:
                if hasattr(message, 'sources') and message.sources:
                    research_sources.extend(message.sources)
        
        # Create AI message with sources attached
        ai_message_with_sources = AIMessage(content=ai_response.content)
        if research_sources:
            ai_message_with_sources.sources = research_sources

        # Create comprehensive result structure
        synthesized_result = {
            "messages": [
                HumanMessage(content=f"Comprehensive analysis synthesis request for: {symbol}"),
                ai_message_with_sources
            ],
            "analysis_type": "comprehensive_synthesis",
            "symbol": symbol,
            "component_analyses": {
                "research_analysis": research_results,
                "financial_analysis": financial_results
            },
            "synthesis_metadata": {
                "research_data_sources": self._extract_data_sources(research_results),
                "financial_data_sources": self._extract_data_sources(financial_results),
                "analysis_timestamp": research_results.get("timestamp", "N/A")
            }
        }

        return synthesized_result
    
    def _extract_analysis_content(self, analysis_results: Dict[str, Any]) -> str:
        """Extract and summarize key insights from agent results to avoid context limits"""
        try:
            if "messages" in analysis_results and len(analysis_results["messages"]) > 0:
                # Get the AI message content (usually the last message)
                for message in reversed(analysis_results["messages"]):
                    if hasattr(message, 'content') and len(message.content) > 100:
                        full_content = message.content
                        
                        # Extract key sections and summarize to fit context window
                        return self._summarize_analysis(full_content)
            
            return "Analysis content not available"
        except Exception as e:
            return f"Error extracting content: {str(e)}"
    
    def _summarize_analysis(self, content: str) -> str:
        """Summarize analysis content to essential insights only"""
        # Split content into sections and extract key points
        lines = content.split('\n')
        
        # Look for key sections and extract bullet points/important data
        key_insights = []
        current_section = ""
        
        for line in lines:
            line = line.strip()
            
            # Identify section headers
            if line.startswith('#') or line.startswith('**') and line.endswith('**'):
                if len(line) < 100:  # Only use short headers
                    current_section = line.replace('#', '').replace('**', '').strip()
                    if current_section and len(key_insights) < 15:  # Limit sections
                        key_insights.append(f"\n**{current_section}**")
            
            # Extract bullet points and key data
            elif line.startswith('-') or line.startswith('•'):
                if len(line) < 150 and len(key_insights) < 25:  # Limit bullet points
                    key_insights.append(line)
            
            # Extract numerical data and specific recommendations
            elif any(keyword in line.lower() for keyword in ['recommendation:', 'target:', 'price:', 'ratio:', '%', '$', 'buy', 'sell', 'hold']):
                if len(line) < 200 and len(key_insights) < 25:
                    key_insights.append(f"- {line}")
        
        # Combine insights with length limit
        summary = '\n'.join(key_insights)
        
        # Truncate if still too long (keep within ~1500 chars per analysis)
        if len(summary) > 1500:
            summary = summary[:1500] + "\n[Analysis truncated for context limits]"
        
        return summary if summary else "Key insights extraction failed"
    
    def _extract_data_sources(self, analysis_results: Dict[str, Any]) -> List[str]:
        """Extract information about data sources used in the analysis"""
        sources = []
        
        try:
            # Check for metadata about data sources
            if "metadata" in analysis_results:
                metadata = analysis_results["metadata"]
                if "data_sources" in metadata:
                    sources.extend(metadata["data_sources"].keys())
            
            # Check for financial data sources
            if "financial_data" in analysis_results:
                sources.append("Financial Statements (yfinance)")
            
            # Check analysis type
            analysis_type = analysis_results.get("analysis_type", "")
            if analysis_type:
                sources.append(f"Analysis Type: {analysis_type}")
        
        except Exception as e:
            sources.append(f"Source extraction error: {str(e)}")
        
        return sources if sources else ["Unknown sources"]
    
    def create_summary_metrics(self, research_results: Dict[str, Any], 
                             financial_results: Dict[str, Any]) -> Dict[str, Any]:
        """Create summary metrics combining both analyses"""
        summary = {
            "symbol": research_results.get("symbol") or financial_results.get("symbol"),
            "analysis_components": [],
            "data_completeness": {},
            "recommendation_alignment": "Unknown"
        }
        
        # Track analysis components
        if research_results.get("messages"):
            summary["analysis_components"].append("Research & Technical Analysis")
        
        if financial_results.get("messages"):
            summary["analysis_components"].append("Financial Statements Analysis")
        
        # Assess data completeness
        summary["data_completeness"] = {
            "research_data": "Complete" if research_results.get("metadata") else "Limited",
            "financial_data": "Complete" if financial_results.get("financial_data") else "Limited",
            "total_sources": len(self._extract_data_sources(research_results)) + len(self._extract_data_sources(financial_results))
        }
        
        return summary
