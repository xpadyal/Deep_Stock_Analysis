from tavily import TavilyClient
from typing import List, Dict, Any
from langchain_core.tools import tool

tavily_client = TavilyClient(api_key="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")

@tool
def search_stock_news(query: str, num_results: int = 5) -> List[Dict[str, Any]]:
    """
    Search for stock-related news articles using Tavily.
    
    Args:
        query: Search query (e.g., "Apple stock", "market trends")
        num_results: Number of results to return (default: 5)
        
    Returns:
        List of dictionaries containing news article information
    """
    try:
        # Use Tavily to search for stock-related news
        response = tavily_client.search(
            query=f"{query} stock news financial market",
            search_depth="advanced",
            max_results=num_results,
            include_answer=False,
            include_raw_content=False
        )
        
        # Format the results for our agent
        formatted_results = []
        for result in response.get('results', []):
            formatted_results.append({
                "title": result.get('title', ''),
                "url": result.get('url', ''),
                "snippet": result.get('content', ''),
                "published_date": result.get('published_date', ''),
                "source": result.get('source', ''),
                "relevance_score": result.get('score', 0.0)
            })
        
        return formatted_results
        
    except Exception as e:

        return []

tools = [search_stock_news]