#!/usr/bin/env python3
"""
Stock Agent Monitoring Script
Monitors application health, cache performance, and system metrics
"""

import requests
import time
import json
import sys
from datetime import datetime
from typing import Dict, Any

class StockAgentMonitor:
    """Monitor for Stock Agent application"""
    
    def __init__(self, backend_url: str = "http://localhost:8000"):
        self.backend_url = backend_url.rstrip('/')
        self.frontend_url = "http://localhost:3000"
        
    def check_backend_health(self) -> Dict[str, Any]:
        """Check backend health"""
        try:
            response = requests.get(f"{self.backend_url}/", timeout=10)
            return {
                "status": "healthy" if response.status_code == 200 else "unhealthy",
                "response_time": response.elapsed.total_seconds(),
                "status_code": response.status_code
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "unhealthy",
                "error": str(e),
                "response_time": None,
                "status_code": None
            }
    
    def check_frontend_health(self) -> Dict[str, Any]:
        """Check frontend health"""
        try:
            response = requests.get(self.frontend_url, timeout=10)
            return {
                "status": "healthy" if response.status_code == 200 else "unhealthy",
                "response_time": response.elapsed.total_seconds(),
                "status_code": response.status_code
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "unhealthy",
                "error": str(e),
                "response_time": None,
                "status_code": None
            }
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache performance statistics"""
        try:
            response = requests.get(f"{self.backend_url}/cache/stats", timeout=10)
            if response.status_code == 200:
                return response.json()
            else:
                return {"error": f"HTTP {response.status_code}"}
        except requests.exceptions.RequestException as e:
            return {"error": str(e)}
    
    def test_cache_performance(self) -> Dict[str, Any]:
        """Test cache performance by making requests"""
        results = {}
        
        # Test popular stocks endpoint
        try:
            # First request (cache miss)
            start_time = time.time()
            response1 = requests.get(f"{self.backend_url}/stocks/popular", timeout=30)
            miss_time = time.time() - start_time
            
            # Second request (cache hit)
            start_time = time.time()
            response2 = requests.get(f"{self.backend_url}/stocks/popular", timeout=30)
            hit_time = time.time() - start_time
            
            if response1.status_code == 200 and response2.status_code == 200:
                speedup = miss_time / hit_time if hit_time > 0 else 0
                results["popular_stocks"] = {
                    "cache_miss_time": round(miss_time, 3),
                    "cache_hit_time": round(hit_time, 3),
                    "speedup_factor": round(speedup, 1),
                    "performance_improvement": f"{speedup:.0f}x faster"
                }
            else:
                results["popular_stocks"] = {"error": "Failed to fetch popular stocks"}
                
        except requests.exceptions.RequestException as e:
            results["popular_stocks"] = {"error": str(e)}
        
        return results
    
    def run_comprehensive_check(self) -> Dict[str, Any]:
        """Run comprehensive health and performance check"""
        timestamp = datetime.now().isoformat()
        
        print(f"🔍 Running comprehensive check at {timestamp}")
        print("=" * 60)
        
        results = {
            "timestamp": timestamp,
            "backend_health": self.check_backend_health(),
            "frontend_health": self.check_frontend_health(),
            "cache_stats": self.get_cache_stats(),
            "cache_performance": self.test_cache_performance()
        }
        
        # Display results
        self.display_results(results)
        
        return results
    
    def display_results(self, results: Dict[str, Any]):
        """Display monitoring results in a readable format"""
        
        # Backend Health
        backend = results["backend_health"]
        if backend["status"] == "healthy":
            print(f"✅ Backend: {backend['status']} (Response time: {backend['response_time']:.3f}s)")
        else:
            print(f"❌ Backend: {backend['status']} - {backend.get('error', 'Unknown error')}")
        
        # Frontend Health
        frontend = results["frontend_health"]
        if frontend["status"] == "healthy":
            print(f"✅ Frontend: {frontend['status']} (Response time: {frontend['response_time']:.3f}s)")
        else:
            print(f"❌ Frontend: {frontend['status']} - {frontend.get('error', 'Unknown error')}")
        
        # Cache Statistics
        cache_stats = results["cache_stats"]
        if "error" not in cache_stats:
            stats = cache_stats.get("cache_stats", {})
            configs = cache_stats.get("cache_configs", {})
            
            print(f"📊 Cache Stats:")
            print(f"   Total entries: {stats.get('total_entries', 0)}")
            print(f"   Active entries: {stats.get('active_entries', 0)}")
            print(f"   Memory usage: ~{stats.get('memory_usage_estimate', 0)} bytes")
            
            print(f"⚙️  Cache Configuration:")
            for data_type, ttl in configs.items():
                print(f"   {data_type}: {ttl}")
        else:
            print(f"❌ Cache Stats: {cache_stats['error']}")
        
        # Cache Performance
        cache_perf = results["cache_performance"]
        if "popular_stocks" in cache_perf and "error" not in cache_perf["popular_stocks"]:
            perf = cache_perf["popular_stocks"]
            print(f"🚀 Cache Performance:")
            print(f"   Cache miss: {perf['cache_miss_time']}s")
            print(f"   Cache hit: {perf['cache_hit_time']}s")
            print(f"   Performance improvement: {perf['performance_improvement']}")
        else:
            print("❌ Cache Performance: Test failed")
        
        print("=" * 60)
    
    def monitor_continuously(self, interval: int = 60):
        """Monitor continuously with specified interval"""
        print(f"🔄 Starting continuous monitoring (interval: {interval}s)")
        print("Press Ctrl+C to stop")
        
        try:
            while True:
                self.run_comprehensive_check()
                print(f"💤 Sleeping for {interval}s...\n")
                time.sleep(interval)
        except KeyboardInterrupt:
            print("\n🛑 Monitoring stopped by user")


def main():
    """Main function"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Stock Agent Monitoring Tool")
    parser.add_argument("--backend-url", default="http://localhost:8000", 
                       help="Backend URL (default: http://localhost:8000)")
    parser.add_argument("--continuous", "-c", action="store_true", 
                       help="Run continuous monitoring")
    parser.add_argument("--interval", "-i", type=int, default=60,
                       help="Monitoring interval in seconds (default: 60)")
    parser.add_argument("--json", "-j", action="store_true",
                       help="Output results as JSON")
    
    args = parser.parse_args()
    
    monitor = StockAgentMonitor(args.backend_url)
    
    if args.continuous:
        monitor.monitor_continuously(args.interval)
    else:
        results = monitor.run_comprehensive_check()
        if args.json:
            print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()


