import os
from typing import Dict, List
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage
from typing import Any
# from services.chunked_technical_analysis import ChunkedTechnicalAnalysis  # TODO: Recreate this file

load_dotenv()

class TechnicalChatAgent:
    """LLM-powered chat agent that loads technical analysis once and keeps conversational memory."""
    _instances: Dict[str, "TechnicalChatAgent"] = {}

    @classmethod
    def get(cls, symbol: str) -> "TechnicalChatAgent":
        symbol = symbol.upper()
        if symbol not in cls._instances:
            cls._instances[symbol] = cls(symbol)
        return cls._instances[symbol]

    def __init__(self, symbol: str):
        self.symbol = symbol.upper()
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key:
            raise ValueError("GROQ_API_KEY not set")

        self.llm = ChatGroq(model="llama-3.1-8b-instant", api_key=groq_api_key)
        self.messages = []

        # Preload technical analysis summary into memory
        summary = self._generate_summary()
        self.messages.append(AIMessage(content=f"Here is the latest technical analysis for {self.symbol}:\n\n{summary}\n\nFeel free to ask any follow-up questions."))

    def _generate_summary(self) -> str:
        """Run the chunked technical analysis and distill a short summary."""
        try:
            # Try to use the technical analysis agent as a fallback
            from agents.technical_agent import TechnicalAnalysisAgent
            analyzer = TechnicalAnalysisAgent()
            result = analyzer.analyze(self.symbol, "1y")
            
            # Find first AIMessage content as summary
            for msg in result.get("messages", []):
                if msg.__class__.__name__ == "AIMessage" and getattr(msg, "content", None):
                    return msg.content
        except Exception as e:
            print(f"Warning: Could not generate technical analysis summary: {e}")
        
        return f"Technical analysis for {self.symbol} is being prepared. You can ask questions about technical indicators, price trends, or trading recommendations."

    def chat(self, user_message: str) -> str:
        """Return agent reply given user input."""
        # Add user message to conversation history
        self.messages.append(HumanMessage(content=user_message))
        
        # Get response from LLM
        response = self.llm.invoke(self.messages)
        
        # Add AI response to conversation history
        self.messages.append(response)
        
        return response.content

