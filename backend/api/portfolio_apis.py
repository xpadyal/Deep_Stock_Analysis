"""
Portfolio Management API Endpoints
FastAPI endpoints for portfolio operations
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database.database import get_db
from services.portfolio_service import PortfolioService
from models.model import (
    CreatePortfolioRequest, UpdatePortfolioRequest, AddTransactionRequest,
    Portfolio, PortfolioSummary, PortfolioDetails, TransactionHistory,
    Transaction, PortfolioListResponse
)
import logging

logger = logging.getLogger(__name__)

# Create router for portfolio endpoints
portfolio_router = APIRouter(prefix="/portfolios", tags=["portfolios"])

# Temporary user ID - will be replaced with actual authentication
TEMP_USER_ID = "temp_user_123"

@portfolio_router.post("/", response_model=Portfolio, status_code=status.HTTP_201_CREATED)
async def create_portfolio(
    request: CreatePortfolioRequest,
    db: Session = Depends(get_db)
):
    """Create a new portfolio"""
    try:
        service = PortfolioService(db)
        portfolio = service.create_portfolio(request, TEMP_USER_ID)
        return portfolio
    except Exception as e:
        logger.error(f"Error creating portfolio: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create portfolio: {str(e)}"
        )

@portfolio_router.get("/", response_model=PortfolioListResponse)
async def get_portfolios(db: Session = Depends(get_db)):
    """Get all portfolios for the current user"""
    try:
        service = PortfolioService(db)
        portfolios = service.get_portfolios(TEMP_USER_ID)
        return PortfolioListResponse(
            portfolios=portfolios,
            total_count=len(portfolios)
        )
    except Exception as e:
        logger.error(f"Error getting portfolios: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get portfolios: {str(e)}"
        )

@portfolio_router.get("/{portfolio_id}", response_model=PortfolioDetails)
async def get_portfolio_details(
    portfolio_id: int,
    db: Session = Depends(get_db)
):
    """Get detailed portfolio information"""
    try:
        service = PortfolioService(db)
        portfolio_details = service.get_portfolio_details(portfolio_id, TEMP_USER_ID)
        return portfolio_details
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error getting portfolio details: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get portfolio details: {str(e)}"
        )

@portfolio_router.put("/{portfolio_id}", response_model=Portfolio)
async def update_portfolio(
    portfolio_id: int,
    request: UpdatePortfolioRequest,
    db: Session = Depends(get_db)
):
    """Update portfolio information"""
    try:
        service = PortfolioService(db)
        portfolio = service.update_portfolio(portfolio_id, request, TEMP_USER_ID)
        return portfolio
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error updating portfolio: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update portfolio: {str(e)}"
        )

@portfolio_router.delete("/{portfolio_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_portfolio(
    portfolio_id: int,
    db: Session = Depends(get_db)
):
    """Delete a portfolio"""
    try:
        service = PortfolioService(db)
        service.delete_portfolio(portfolio_id, TEMP_USER_ID)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error deleting portfolio: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete portfolio: {str(e)}"
        )

# Transaction endpoints

@portfolio_router.post("/{portfolio_id}/transactions", response_model=Transaction, status_code=status.HTTP_201_CREATED)
async def add_transaction(
    portfolio_id: int,
    request: AddTransactionRequest,
    db: Session = Depends(get_db)
):
    """Add a transaction to a portfolio"""
    try:
        # Set portfolio_id from URL parameter
        request.portfolio_id = portfolio_id
        
        service = PortfolioService(db)
        transaction = service.add_transaction(request, TEMP_USER_ID)
        return transaction
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error adding transaction: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to add transaction: {str(e)}"
        )

@portfolio_router.get("/{portfolio_id}/transactions", response_model=TransactionHistory)
async def get_transaction_history(
    portfolio_id: int,
    page: int = 1,
    page_size: int = 50,
    db: Session = Depends(get_db)
):
    """Get transaction history for a portfolio"""
    try:
        service = PortfolioService(db)
        history = service.get_transaction_history(portfolio_id, TEMP_USER_ID, page, page_size)
        return history
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error getting transaction history: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get transaction history: {str(e)}"
        )

