"""
Main entry point for the Stock Agent application
API Router/Client
"""

import uvicorn
import httpx
import asyncio

def run_api_server():
    """Run the FastAPI server"""
    uvicorn.run(
        "api.apis:app",  # Import string format for proper reloading
        host="0.0.0.0", 
        port=8000,
        reload=False,  # Enable hot reloading for development
        timeout_keep_alive=300,  # 5 minutes keep-alive
        timeout_graceful_shutdown=30,
        limit_concurrency=100,
        limit_max_requests=1000,
        access_log=True
    )

async def test_api_endpoints():
    """Test API endpoints via HTTP calls"""
    base_url = "http://localhost:8000"
    
    async with httpx.AsyncClient() as client:
        try:
            # Test research endpoint
            research_data = {"topic": "Tesla stock"}
            response = await client.post(f"{base_url}/research", json=research_data)
            print(f"Research Status: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"Topic: {result['topic']}")
                print(f"Status: {result['status']}")
                print(f"Messages: {len(result['messages'])} messages")
            
            # Test tools endpoint
            response = await client.get(f"{base_url}/tools")
            print(f"Tools Status: {response.status_code}")
            
            if response.status_code == 200:
                tools = response.json()
                print(f"Available tools: {len(tools['tools'])}")
                for tool in tools['tools']:
                    print(f"  - {tool['name']}: {tool['description']}")

            # Test agent info endpoint
            response = await client.get(f"{base_url}/agent/info")
            print(f"Agent Info Status: {response.status_code}")
            
            if response.status_code == 200:
                info = response.json()
                print(f"Agent Type: {info['agent_type']}")
                print(f"LLM Model: {info['llm_model']}")
                print(f"Search Engine: {info['search_engine']}")
            
        except httpx.ConnectError:
            print("❌ Connection failed - is the server running?")
        except Exception as e:
            print(f"❌ Error: {e}")

def main():
    """Main entry point"""
    import sys
    
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == "api":
            print("🚀 Starting API server...")
            run_api_server()
        elif command == "test":
            print("🧪 Testing API endpoints...")
            asyncio.run(test_api_endpoints())
        else:
            print(f"❌ Unknown command: {command}")
            print("Usage: python main.py [api|test]")
    else:
        print("🚀 Starting API server (default)...")
        run_api_server()

if __name__ == "__main__":
    main()