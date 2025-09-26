import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.messages import HumanMessage, AIMessage
from models.model import ResearchState
from utils.tools import tools

load_dotenv()

class ResearchAgent:
    """Basic research agent using LangGraph"""

    
    
    def __init__(self):
        groq_api_key = os.getenv("GROQ_API_KEY")
        self.llm = ChatGroq(model="llama-3.1-8b-instant", api_key=groq_api_key)
        self.llm_with_tools = self.llm.bind_tools(tools)
        self.graph = self._build_graph()
    
    def _build_graph(self):
        """Build the agent workflow"""
        workflow = StateGraph(ResearchState)
        
        # Add tools node
        tools_node = ToolNode(tools=tools)
        workflow.add_node("tools", tools_node)
        
        # Add chatbot node
        workflow.add_node("chatbot", self._chatbot_node)
        
        # Add conditional edges - if tools are called, go to tools node
        workflow.add_conditional_edges(
            "chatbot",
            tools_condition,
        )
        
        # After tools, go back to chatbot
        workflow.add_edge("tools", "chatbot")
        
        # Set entry point
        workflow.set_entry_point("chatbot")
        
        return workflow.compile()
    
    def _chatbot_node(self, state: ResearchState):
        """Chatbot node that can decide to use tools"""
        # Get the AI response
        ai_response = self.llm_with_tools.invoke(state.messages)
        
        # Check if there are tool messages with sources
        tool_sources = []
        for message in state.messages:
            message_type = getattr(message, '__class__', {}).get('__name__', '').lower()
            
            # Look for ToolMessage or any message with 'tool' in the type
            if 'tool' in message_type or (hasattr(message, 'type') and 'tool' in str(message.type).lower()):
                # Extract sources from tool message content
                if hasattr(message, 'content') and message.content:
                    try:
                        import json
                        content = str(message.content)
                        if content.startswith('['):
                            sources = json.loads(content)
                            if isinstance(sources, list):
                                tool_sources.extend(sources)
                        # Also check if content is already a list of sources
                        elif isinstance(message.content, list):
                            tool_sources.extend(message.content)
                    except (json.JSONDecodeError, TypeError, AttributeError):
                        pass
        
        # If we have sources, attach them to the AI message
        if tool_sources:
            # Create a new AI message with sources attached
            ai_message_with_sources = AIMessage(
                content=ai_response.content,
                additional_kwargs=ai_response.additional_kwargs,
                response_metadata=ai_response.response_metadata,
                id=ai_response.id
            )
            # Add sources to the message
            ai_message_with_sources.sources = tool_sources
            return {"messages": [ai_message_with_sources]}
        
        return {"messages": [ai_response]}
    
    def run(self, topic: str):
        """Run research on a topic"""
        # Simplified approach - direct tool calling without complex LangGraph workflow
        from utils.tools import search_stock_news
        
        # First, call the search tool directly
        search_query = f"{topic} stock news financial analysis"
        search_results = search_stock_news.invoke({"query": search_query, "num_results": 8})
        
        # Create analysis prompt with search results
        analysis_prompt = f"""You are a professional financial analyst. Based on the following search results about {topic}, provide a comprehensive analysis.

Search Results:
{search_results}

Please provide a detailed analysis with the following structure:

**Executive Summary**
Provide a brief overview of the key findings.

**Key Findings**
List the main points with specific data and source attribution.

**Detailed Analysis by Category**
Break down the analysis into categories like:
- Current stock performance and price movements
- Financial metrics and ratios  
- Market sentiment and analyst opinions
- Recent news and events impact
- Risk factors and opportunities

**Risk Assessment**
Evaluate the key risks and opportunities.

**Investment Implications**
Provide actionable investment insights.

**Conclusion**
Summarize key takeaways and recommendations.

Be specific with numbers, percentages, and quotes from the sources. Reference which source provided each piece of information."""

        # Get AI analysis
        ai_response = self.llm.invoke([HumanMessage(content=analysis_prompt)])
        
        # Create a mock result structure that matches what the API expects
        result = {
            "messages": [
                HumanMessage(content=f"Research request for: {topic}"),
                AIMessage(content=ai_response.content, sources=search_results)
            ]
        }
        
        return result