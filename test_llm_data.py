#!/usr/bin/env python3
"""
Test script to analyze what data is being sent to LLMs for technical analysis and chat.
This will help understand the token usage and data flow.
"""

import os
import sys
import json
from datetime import datetime

# Add the backend directory to the path
sys.path.append('/Users/sahilpadyal/Documents/Stock_agent/backend')

def test_technical_analysis_llm_data():
    """Test what data is sent to the technical analysis LLM"""
    print("=" * 80)
    print("🔍 TESTING TECHNICAL ANALYSIS LLM DATA")
    print("=" * 80)
    
    try:
        from agents.technical_agent import TechnicalAnalysisAgent
        from utils.technical_tools import get_stock_price, get_technical_indicators, get_price_history
        
        # Initialize the technical analysis agent
        agent = TechnicalAnalysisAgent()
        
        # Test with AAPL
        symbol = "AAPL"
        period = "1y"
        
        print(f"📊 Testing with {symbol} for {period} period")
        print()
        
        # Get the system prompt and initial state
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
                {"type": "HumanMessage", "content": system_prompt},
                {"type": "HumanMessage", "content": f"Analyze {symbol} for {period}. Call the 3 tools in order, then provide analysis."}
            ],
            "symbol": symbol,
            "period": period
        }
        
        print("📝 SYSTEM PROMPT:")
        print(f"Length: {len(system_prompt)} characters")
        print(f"Estimated tokens: {len(system_prompt.split())} words")
        print("-" * 40)
        print(system_prompt)
        print()
        
        # Test each tool individually to see data size
        print("🔧 TESTING INDIVIDUAL TOOLS:")
        print("-" * 40)
        
        # 1. Stock Price Tool
        print("1. get_stock_price:")
        try:
            stock_data = get_stock_price.invoke({"symbol": symbol})
            stock_json = json.dumps(stock_data, indent=2)
            print(f"   Data size: {len(stock_json)} characters")
            print(f"   Estimated tokens: {len(stock_json.split())} words")
            print(f"   Sample data: {json.dumps(stock_data, indent=2)[:200]}...")
        except Exception as e:
            print(f"   Error: {e}")
        print()
        
        # 2. Technical Indicators Tool
        print("2. get_technical_indicators:")
        try:
            tech_data = get_technical_indicators.invoke({"symbol": symbol, "period": period})
            tech_json = json.dumps(tech_data, indent=2)
            print(f"   Data size: {len(tech_json)} characters")
            print(f"   Estimated tokens: {len(tech_json.split())} words")
            print(f"   Sample data: {json.dumps(tech_data, indent=2)[:200]}...")
        except Exception as e:
            print(f"   Error: {e}")
        print()
        
        # 3. Price History Tool
        print("3. get_price_history:")
        try:
            price_data = get_price_history.invoke({"symbol": symbol, "period": period})
            price_json = json.dumps(price_data, indent=2)
            print(f"   Data size: {len(price_json)} characters")
            print(f"   Estimated tokens: {len(price_json.split())} words")
            print(f"   Sample data: {json.dumps(price_data, indent=2)[:200]}...")
        except Exception as e:
            print(f"   Error: {e}")
        print()
        
        # Calculate total estimated data size
        total_chars = len(system_prompt)
        total_chars += len(stock_json) if 'stock_json' in locals() else 0
        total_chars += len(tech_json) if 'tech_json' in locals() else 0
        total_chars += len(price_json) if 'price_json' in locals() else 0
        
        print("📊 TOTAL ESTIMATED DATA SIZE:")
        print(f"   Total characters: {total_chars:,}")
        print(f"   Estimated tokens: {total_chars // 4:,} (rough estimate: 4 chars = 1 token)")
        print(f"   Token limit for llama-3.1-8b-instant: 6,000 tokens per minute")
        print(f"   Usage: {(total_chars // 4) / 6000 * 100:.1f}% of token limit")
        print()
        
        # Run the actual analysis to see what gets sent to LLM
        print("🤖 RUNNING ACTUAL TECHNICAL ANALYSIS:")
        print("-" * 40)
        try:
            result = agent.analyze(symbol, period)
            
            print(f"   Messages returned: {len(result.get('messages', []))}")
            
            # Analyze each message
            for i, msg in enumerate(result.get('messages', [])):
                msg_type = msg.__class__.__name__
                content = getattr(msg, 'content', '')
                content_len = len(content) if content else 0
                
                print(f"   Message {i}: {msg_type}")
                print(f"     Content length: {content_len} characters")
                print(f"     Estimated tokens: {content_len // 4}")
                
                if content and len(content) < 500:
                    print(f"     Content preview: {content[:200]}...")
                print()
                
        except Exception as e:
            print(f"   Error running analysis: {e}")
            import traceback
            traceback.print_exc()
        
    except Exception as e:
        print(f"❌ Error in technical analysis test: {e}")
        import traceback
        traceback.print_exc()

def test_technical_chat_llm_data():
    """Test what data is sent to the technical chat LLM"""
    print("=" * 80)
    print("💬 TESTING TECHNICAL CHAT LLM DATA")
    print("=" * 80)
    
    try:
        from agents.technical_chat_agent import TechnicalChatAgent
        
        # Initialize the technical chat agent
        agent = TechnicalChatAgent("AAPL")
        
        print("📊 Testing technical chat with AAPL")
        print()
        
        # Test a sample chat message
        user_message = "What do you think about AAPL's current technical indicators?"
        
        print(f"💬 USER MESSAGE:")
        print(f"   Length: {len(user_message)} characters")
        print(f"   Content: {user_message}")
        print()
        
        # Check the agent's memory/context
        print("🧠 AGENT MEMORY/CONTEXT:")
        if hasattr(agent, 'messages'):
            print(f"   Messages in memory: {len(agent.messages)}")
            for i, msg in enumerate(agent.messages):
                msg_type = msg.__class__.__name__
                content = getattr(msg, 'content', '')
                content_len = len(content) if content else 0
                
                print(f"   Message {i}: {msg_type}")
                print(f"     Content length: {content_len} characters")
                print(f"     Content preview: {content[:200]}...")
        else:
            print("   No messages in memory")
        print()
        
        # Test the chat functionality
        print("🤖 RUNNING TECHNICAL CHAT:")
        print("-" * 40)
        try:
            response = agent.chat(user_message)
            
            print(f"   Response length: {len(response)} characters")
            print(f"   Estimated tokens: {len(response.split())} words")
            print(f"   Response preview: {response[:300]}...")
            print()
            
            # Check memory after chat
            print("🧠 MEMORY AFTER CHAT:")
            if hasattr(agent, 'messages'):
                print(f"   Messages in memory: {len(agent.messages)}")
                for i, msg in enumerate(agent.messages):
                    msg_type = msg.__class__.__name__
                    content = getattr(msg, 'content', '')
                    content_len = len(content) if content else 0
                    
                    print(f"   Message {i}: {msg_type}")
                    print(f"     Content length: {content_len} characters")
                    if content_len < 300:
                        print(f"     Content: {content}")
                    else:
                        print(f"     Content preview: {content[:200]}...")
            print()
            
        except Exception as e:
            print(f"   Error in chat: {e}")
            import traceback
            traceback.print_exc()
        
    except Exception as e:
        print(f"❌ Error in technical chat test: {e}")
        import traceback
        traceback.print_exc()

def test_api_endpoint_data():
    """Test what data is sent through the API endpoints"""
    print("=" * 80)
    print("🌐 TESTING API ENDPOINT DATA")
    print("=" * 80)
    
    import requests
    import json
    
    # Test technical analysis API
    print("📊 TECHNICAL ANALYSIS API:")
    print("-" * 40)
    
    try:
        response = requests.post(
            "http://localhost:8000/technical-analysis",
            json={"symbol": "AAPL", "period": "1y"},
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            
            print(f"   Status: {response.status_code}")
            print(f"   Response size: {len(response.text)} characters")
            print(f"   Analysis field length: {len(data.get('analysis', ''))}")
            print(f"   Messages count: {len(data.get('messages', []))}")
            print(f"   Analysis completed: {data.get('analysis_completed', False)}")
            
            # Show analysis preview
            analysis = data.get('analysis', '')
            if analysis:
                print(f"   Analysis preview: {analysis[:300]}...")
            else:
                print("   No analysis content found")
                
        else:
            print(f"   Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"   Error: {e}")
    
    print()
    
    # Test technical chat API
    print("💬 TECHNICAL CHAT API:")
    print("-" * 40)
    
    try:
        response = requests.post(
            "http://localhost:8000/technical-chat",
            json={"message": "What do you think about AAPL's RSI?", "symbol": "AAPL"},
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            
            print(f"   Status: {response.status_code}")
            print(f"   Response size: {len(response.text)} characters")
            print(f"   Response: {data.get('response', 'No response')}")
            
        else:
            print(f"   Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"   Error: {e}")

def main():
    """Run all tests"""
    print("🚀 LLM DATA ANALYSIS TEST")
    print(f"⏰ Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # Test technical analysis LLM data
    test_technical_analysis_llm_data()
    
    print("\n" + "=" * 80)
    print()
    
    # Test technical chat LLM data
    test_technical_chat_llm_data()
    
    print("\n" + "=" * 80)
    print()
    
    # Test API endpoint data
    test_api_endpoint_data()
    
    print("\n" + "=" * 80)
    print("✅ All tests completed!")
    print(f"⏰ Finished at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

if __name__ == "__main__":
    main()

