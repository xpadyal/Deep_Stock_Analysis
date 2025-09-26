"""
Financial Statements Agent
Specialized agent for comprehensive financial statement analysis
"""

import os
from typing import Dict, Any
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage
import yfinance as yf
import pandas as pd
import numpy as np

load_dotenv()

class FinancialStatementsAgent:
    """Specialized agent for deep financial statement analysis"""
    
    def __init__(self):
        """Initialize the financial statements agent"""
        self.llm = ChatGroq(
            temperature=0.1,
            model_name="llama-3.1-8b-instant",
            groq_api_key=os.getenv("GROQ_API_KEY")
        )
    
    def get_financial_statements(self, symbol: str) -> Dict[str, Any]:
        """Get comprehensive financial statements data"""
        try:
            ticker = yf.Ticker(symbol)
            
            # Get financial statements
            income_stmt = ticker.financials
            balance_sheet = ticker.balance_sheet
            cash_flow = ticker.cashflow
            
            # Get quarterly data for trends
            quarterly_income = ticker.quarterly_financials
            quarterly_balance = ticker.quarterly_balance_sheet
            quarterly_cashflow = ticker.quarterly_cashflow
            
            # Get additional info
            info = ticker.info
            dividends = ticker.dividends
            
            financial_data = {
                "symbol": symbol,
                "company_name": info.get("longName", "N/A"),
                "sector": info.get("sector", "N/A"),
                "industry": info.get("industry", "N/A"),
                
                # Annual Financial Statements (last 4 years)
                "income_statement": self._process_income_statement(income_stmt),
                "balance_sheet": self._process_balance_sheet(balance_sheet),
                "cash_flow": self._process_cash_flow(cash_flow),
                
                # Quarterly trends (last 4 quarters)
                "quarterly_trends": {
                    "income": self._process_quarterly_trends(quarterly_income),
                    "balance": self._process_quarterly_trends(quarterly_balance),
                    "cashflow": self._process_quarterly_trends(quarterly_cashflow)
                },
                
                # Dividend analysis
                "dividend_analysis": self._analyze_dividends(dividends, info),
                
                # Financial ratios and metrics
                "financial_ratios": self._calculate_comprehensive_ratios(income_stmt, balance_sheet, cash_flow, info),
                
                # Growth analysis
                "growth_analysis": self._analyze_growth_trends(income_stmt, quarterly_income),
                
                # Financial health assessment
                "financial_health": self._assess_financial_health(balance_sheet, cash_flow, info)
            }
            
            return financial_data
            
        except Exception as e:
            return {"error": f"Failed to get financial statements for {symbol}: {str(e)}"}
    
    def _process_income_statement(self, income_stmt: pd.DataFrame) -> Dict[str, Any]:
        """Process and structure income statement data"""
        if income_stmt.empty:
            return {"error": "No income statement data available"}
        
        # Get last 4 years of data
        years = income_stmt.columns[:4] if len(income_stmt.columns) >= 4 else income_stmt.columns
        
        processed_data = {
            "periods": [str(year.year) for year in years],
            "metrics": {}
        }
        
        # Key income statement metrics
        key_metrics = {
            "Total Revenue": "revenue",
            "Cost Of Revenue": "cost_of_revenue", 
            "Gross Profit": "gross_profit",
            "Operating Income": "operating_income",
            "Net Income": "net_income",
            "EBITDA": "ebitda",
            "EBIT": "ebit",
            "Interest Expense": "interest_expense",
            "Tax Provision": "tax_expense"
        }
        
        for metric_name, key in key_metrics.items():
            if metric_name in income_stmt.index:
                values = []
                for year in years:
                    value = income_stmt.loc[metric_name, year]
                    values.append(float(value) if pd.notna(value) else None)
                processed_data["metrics"][key] = values
        
        return processed_data
    
    def _process_balance_sheet(self, balance_sheet: pd.DataFrame) -> Dict[str, Any]:
        """Process and structure balance sheet data"""
        if balance_sheet.empty:
            return {"error": "No balance sheet data available"}
        
        years = balance_sheet.columns[:4] if len(balance_sheet.columns) >= 4 else balance_sheet.columns
        
        processed_data = {
            "periods": [str(year.year) for year in years],
            "metrics": {}
        }
        
        # Key balance sheet metrics
        key_metrics = {
            "Total Assets": "total_assets",
            "Current Assets": "current_assets",
            "Cash And Cash Equivalents": "cash_and_equivalents",
            "Total Debt": "total_debt",
            "Current Liabilities": "current_liabilities",
            "Total Stockholder Equity": "stockholders_equity",
            "Retained Earnings": "retained_earnings",
            "Working Capital": "working_capital"
        }
        
        for metric_name, key in key_metrics.items():
            if metric_name in balance_sheet.index:
                values = []
                for year in years:
                    value = balance_sheet.loc[metric_name, year]
                    values.append(float(value) if pd.notna(value) else None)
                processed_data["metrics"][key] = values
        
        return processed_data
    
    def _process_cash_flow(self, cash_flow: pd.DataFrame) -> Dict[str, Any]:
        """Process and structure cash flow data"""
        if cash_flow.empty:
            return {"error": "No cash flow data available"}
        
        years = cash_flow.columns[:4] if len(cash_flow.columns) >= 4 else cash_flow.columns
        
        processed_data = {
            "periods": [str(year.year) for year in years],
            "metrics": {}
        }
        
        # Key cash flow metrics
        key_metrics = {
            "Operating Cash Flow": "operating_cash_flow",
            "Free Cash Flow": "free_cash_flow",
            "Capital Expenditure": "capital_expenditure",
            "Dividends Paid": "dividends_paid",
            "Issuance Of Debt": "debt_issuance",
            "Repayment Of Debt": "debt_repayment",
            "Repurchase Of Capital Stock": "share_repurchases"
        }
        
        for metric_name, key in key_metrics.items():
            if metric_name in cash_flow.index:
                values = []
                for year in years:
                    value = cash_flow.loc[metric_name, year]
                    values.append(float(value) if pd.notna(value) else None)
                processed_data["metrics"][key] = values
        
        return processed_data
    
    def _process_quarterly_trends(self, quarterly_data: pd.DataFrame) -> Dict[str, Any]:
        """Process quarterly data for trend analysis"""
        if quarterly_data.empty:
            return {"error": "No quarterly data available"}
        
        quarters = quarterly_data.columns[:4] if len(quarterly_data.columns) >= 4 else quarterly_data.columns
        
        # Focus on key metrics for quarterly trends
        key_metrics = ["Total Revenue", "Net Income", "Operating Cash Flow"]
        trends = {}
        
        for metric in key_metrics:
            if metric in quarterly_data.index:
                values = []
                for quarter in quarters:
                    value = quarterly_data.loc[metric, quarter]
                    values.append(float(value) if pd.notna(value) else None)
                trends[metric.lower().replace(" ", "_")] = {
                    "periods": [str(q) for q in quarters],
                    "values": values
                }
        
        return trends
    
    def _analyze_dividends(self, dividends: pd.Series, info: Dict) -> Dict[str, Any]:
        """Analyze dividend history and sustainability"""
        dividend_analysis = {
            "current_yield": info.get("dividendYield", "N/A"),
            "payout_ratio": info.get("payoutRatio", "N/A"),
            "ex_dividend_date": info.get("exDividendDate", "N/A"),
            "dividend_rate": info.get("dividendRate", "N/A")
        }
        
        if not dividends.empty:
            # Calculate dividend growth
            recent_dividends = dividends.tail(8)  # Last 2 years (quarterly)
            if len(recent_dividends) >= 4:
                current_year = recent_dividends.tail(4).sum()
                previous_year = recent_dividends.head(4).sum() if len(recent_dividends) == 8 else None
                
                if previous_year and previous_year > 0:
                    dividend_growth = ((current_year - previous_year) / previous_year) * 100
                    dividend_analysis["annual_growth_rate"] = round(dividend_growth, 2)
            
            # Dividend consistency
            dividend_analysis["consecutive_payments"] = len(dividends)
            dividend_analysis["last_payment"] = float(dividends.iloc[-1]) if len(dividends) > 0 else None
            dividend_analysis["payment_history"] = {
                "last_4_payments": dividends.tail(4).tolist(),
                "dates": [str(date) for date in dividends.tail(4).index]
            }
        
        return dividend_analysis
    
    def _calculate_comprehensive_ratios(self, income_stmt: pd.DataFrame, balance_sheet: pd.DataFrame, 
                                       cash_flow: pd.DataFrame, info: Dict) -> Dict[str, Any]:
        """Calculate comprehensive financial ratios"""
        ratios = {}
        
        try:
            # Get latest year data
            if not income_stmt.empty and not balance_sheet.empty:
                latest_income = income_stmt.iloc[:, 0]
                latest_balance = balance_sheet.iloc[:, 0]
                
                # Profitability Ratios
                revenue = latest_income.get("Total Revenue")
                net_income = latest_income.get("Net Income")
                total_assets = latest_balance.get("Total Assets")
                stockholders_equity = latest_balance.get("Total Stockholder Equity")
                
                if revenue and revenue != 0:
                    ratios["net_profit_margin"] = (net_income / revenue) * 100 if net_income else None
                
                if total_assets and total_assets != 0:
                    ratios["roa"] = (net_income / total_assets) * 100 if net_income else None
                
                if stockholders_equity and stockholders_equity != 0:
                    ratios["roe"] = (net_income / stockholders_equity) * 100 if net_income else None
                
                # Efficiency Ratios
                cost_of_revenue = latest_income.get("Cost Of Revenue")
                if revenue and cost_of_revenue:
                    ratios["gross_margin"] = ((revenue - cost_of_revenue) / revenue) * 100
                
                # Leverage Ratios
                total_debt = latest_balance.get("Total Debt")
                if total_debt and stockholders_equity:
                    ratios["debt_to_equity"] = total_debt / stockholders_equity
                
                if total_debt and total_assets:
                    ratios["debt_ratio"] = total_debt / total_assets
                
                # Liquidity Ratios
                current_assets = latest_balance.get("Current Assets")
                current_liabilities = latest_balance.get("Current Liabilities")
                
                if current_assets and current_liabilities and current_liabilities != 0:
                    ratios["current_ratio"] = current_assets / current_liabilities
        
        except Exception as e:
            ratios["calculation_error"] = str(e)
        
        # Add ratios from yfinance info
        yf_ratios = {
            "pe_ratio": info.get("trailingPE"),
            "forward_pe": info.get("forwardPE"),
            "peg_ratio": info.get("pegRatio"),
            "price_to_book": info.get("priceToBook"),
            "price_to_sales": info.get("priceToSalesTrailing12Months"),
            "enterprise_value": info.get("enterpriseValue"),
            "ev_to_revenue": info.get("enterpriseToRevenue"),
            "ev_to_ebitda": info.get("enterpriseToEbitda")
        }
        
        ratios.update({k: v for k, v in yf_ratios.items() if v is not None})
        
        return ratios
    
    def _analyze_growth_trends(self, income_stmt: pd.DataFrame, quarterly_income: pd.DataFrame) -> Dict[str, Any]:
        """Analyze growth trends over multiple periods"""
        growth_analysis = {}
        
        try:
            # Annual growth rates
            if not income_stmt.empty and len(income_stmt.columns) >= 2:
                revenue_data = income_stmt.loc["Total Revenue"] if "Total Revenue" in income_stmt.index else None
                net_income_data = income_stmt.loc["Net Income"] if "Net Income" in income_stmt.index else None
                
                if revenue_data is not None and len(revenue_data) >= 2:
                    current_revenue = revenue_data.iloc[0]
                    previous_revenue = revenue_data.iloc[1]
                    if previous_revenue and previous_revenue != 0:
                        growth_analysis["revenue_growth_yoy"] = ((current_revenue - previous_revenue) / previous_revenue) * 100
                
                if net_income_data is not None and len(net_income_data) >= 2:
                    current_earnings = net_income_data.iloc[0]
                    previous_earnings = net_income_data.iloc[1]
                    if previous_earnings and previous_earnings != 0:
                        growth_analysis["earnings_growth_yoy"] = ((current_earnings - previous_earnings) / previous_earnings) * 100
            
            # Quarterly growth trends
            if not quarterly_income.empty and len(quarterly_income.columns) >= 4:
                q_revenue = quarterly_income.loc["Total Revenue"] if "Total Revenue" in quarterly_income.index else None
                if q_revenue is not None and len(q_revenue) >= 4:
                    # Latest quarter vs same quarter last year
                    latest_q = q_revenue.iloc[0]
                    same_q_last_year = q_revenue.iloc[3] if len(q_revenue) > 3 else None
                    if same_q_last_year and same_q_last_year != 0:
                        growth_analysis["revenue_growth_quarterly"] = ((latest_q - same_q_last_year) / same_q_last_year) * 100
        
        except Exception as e:
            growth_analysis["calculation_error"] = str(e)
        
        return growth_analysis
    
    def _assess_financial_health(self, balance_sheet: pd.DataFrame, cash_flow: pd.DataFrame, info: Dict) -> Dict[str, Any]:
        """Assess overall financial health"""
        health_metrics = {}
        
        try:
            # Cash position
            if not balance_sheet.empty:
                latest_balance = balance_sheet.iloc[:, 0]
                cash = latest_balance.get("Cash And Cash Equivalents")
                total_debt = latest_balance.get("Total Debt")
                
                if cash and total_debt:
                    health_metrics["net_cash_position"] = cash - total_debt
                    health_metrics["cash_to_debt_ratio"] = cash / total_debt if total_debt != 0 else float('inf')
            
            # Cash flow health
            if not cash_flow.empty:
                latest_cf = cash_flow.iloc[:, 0]
                operating_cf = latest_cf.get("Operating Cash Flow")
                free_cf = latest_cf.get("Free Cash Flow")
                
                if operating_cf:
                    health_metrics["operating_cash_flow"] = operating_cf
                    health_metrics["ocf_positive"] = operating_cf > 0
                
                if free_cf:
                    health_metrics["free_cash_flow"] = free_cf
                    health_metrics["fcf_positive"] = free_cf > 0
            
            # Credit metrics from yfinance
            health_metrics.update({
                "current_ratio": info.get("currentRatio"),
                "quick_ratio": info.get("quickRatio"),
                "debt_to_equity": info.get("debtToEquity"),
                "interest_coverage": info.get("interestCoverage")
            })
        
        except Exception as e:
            health_metrics["assessment_error"] = str(e)
        
        return health_metrics

    def run(self, symbol: str) -> Dict[str, Any]:
        """Run comprehensive financial statement analysis"""

        # Get comprehensive financial data
        financial_data = self.get_financial_statements(symbol)
        
        if "error" in financial_data:
            return {"error": financial_data["error"]}
        
        # Create detailed analysis prompt
        analysis_prompt = f"""You are a professional financial analyst specializing in financial statement analysis. Analyze the comprehensive financial data for {symbol} and provide detailed insights.

## FINANCIAL DATA PROVIDED:

### COMPANY OVERVIEW:
Company: {financial_data.get('company_name', 'N/A')}
Symbol: {symbol}
Sector: {financial_data.get('sector', 'N/A')}
Industry: {financial_data.get('industry', 'N/A')}

### INCOME STATEMENT ANALYSIS:
{financial_data.get('income_statement', {})}

### BALANCE SHEET ANALYSIS:
{financial_data.get('balance_sheet', {})}

### CASH FLOW ANALYSIS:
{financial_data.get('cash_flow', {})}

### FINANCIAL RATIOS:
{financial_data.get('financial_ratios', {})}

### GROWTH ANALYSIS:
{financial_data.get('growth_analysis', {})}

### DIVIDEND ANALYSIS:
{financial_data.get('dividend_analysis', {})}

### FINANCIAL HEALTH METRICS:
{financial_data.get('financial_health', {})}

### QUARTERLY TRENDS:
{financial_data.get('quarterly_trends', {})}

PROVIDE COMPREHENSIVE FINANCIAL ANALYSIS WITH THE FOLLOWING STRUCTURE:

# Financial Statement Analysis for {symbol}

## Executive Summary
- Overall financial health assessment
- Key strengths and concerns
- Investment thesis from financial perspective

## Revenue & Profitability Analysis
- Revenue trends and growth sustainability
- Profit margin analysis and efficiency
- Earnings quality assessment
- Seasonal patterns and quarterly trends

## Balance Sheet Strength
- Asset quality and composition
- Debt levels and capital structure
- Liquidity position and working capital
- Equity growth and retained earnings

## Cash Flow Assessment
- Operating cash flow trends and quality
- Free cash flow generation ability
- Capital allocation and investment patterns
- Cash conversion cycle efficiency

## Financial Ratios Deep Dive
- Profitability ratios (ROE, ROA, margins)
- Efficiency ratios (asset turnover, inventory)
- Leverage ratios (debt-to-equity, coverage)
- Valuation ratios (P/E, P/B, EV/EBITDA)

## Growth Analysis
- Historical growth rates and consistency
- Revenue growth sustainability
- Earnings growth quality
- Future growth prospects from financials

## Dividend Analysis
- Dividend sustainability and coverage
- Payout policy and shareholder returns
- Dividend growth history and prospects
- Alternative capital allocation

## Financial Health Score
- Overall financial strength rating
- Key risk factors and red flags
- Competitive advantages from financials
- Crisis resilience assessment

## Investment Implications
- Valuation attractiveness from fundamentals
- Risk-return profile from financial perspective
- Key metrics to monitor going forward
- Financial-based investment recommendation

**CRITICAL REQUIREMENTS:**
- Base analysis ONLY on the provided financial data
- Use specific numbers, percentages, and metrics
- Identify trends across multiple years
- Highlight any concerning patterns or red flags
- Provide actionable insights for investors
- Use markdown formatting for clear structure
"""

        # Get AI analysis

        ai_response = self.llm.invoke([HumanMessage(content=analysis_prompt)])
        
        # Create result structure
        result = {
            "messages": [
                HumanMessage(content=f"Financial statement analysis request for: {symbol}"),
                AIMessage(content=ai_response.content)
            ],
            "financial_data": financial_data,
            "analysis_type": "financial_statements",
            "symbol": symbol
        }

        return result
