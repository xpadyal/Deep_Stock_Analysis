"""
Portfolio Management Service
Handles all portfolio-related business logic and calculations
"""

from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import logging
from database.database import PortfolioDB, PositionDB, TransactionDB, PortfolioPerformanceDB
from models.model import (
    Portfolio, Position, Transaction, PortfolioPerformance, PortfolioAnalytics,
    CreatePortfolioRequest, UpdatePortfolioRequest, AddTransactionRequest,
    PortfolioSummary, PositionWithMetrics, PortfolioDetails, TransactionHistory
)
from utils.technical_tools import get_stock_price

logger = logging.getLogger(__name__)

class PortfolioService:
    """Service class for portfolio management operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    # Portfolio CRUD Operations
    
    def create_portfolio(self, request: CreatePortfolioRequest, user_id: str) -> Portfolio:
        """Create a new portfolio"""
        try:
            # If this is the first portfolio, make it default
            existing_count = self.db.query(PortfolioDB).filter(PortfolioDB.user_id == user_id).count()
            is_default = existing_count == 0
            
            portfolio_db = PortfolioDB(
                user_id=user_id,
                name=request.name,
                description=request.description,
                currency=request.currency,
                is_default=is_default
            )
            
            self.db.add(portfolio_db)
            self.db.commit()
            self.db.refresh(portfolio_db)

            return self._portfolio_db_to_model(portfolio_db)
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error creating portfolio: {e}")
            raise
    
    def get_portfolios(self, user_id: str) -> List[PortfolioSummary]:
        """Get all portfolios for a user with summary metrics"""
        try:
            portfolios_db = self.db.query(PortfolioDB).filter(PortfolioDB.user_id == user_id).all()
            
            portfolio_summaries = []
            for portfolio_db in portfolios_db:
                summary = self._calculate_portfolio_summary(portfolio_db)
                portfolio_summaries.append(summary)
            
            return portfolio_summaries
            
        except Exception as e:
            logger.error(f"Error getting portfolios: {e}")
            raise
    
    def get_portfolio_details(self, portfolio_id: int, user_id: str) -> PortfolioDetails:
        """Get detailed portfolio information"""
        try:
            portfolio_db = self.db.query(PortfolioDB).filter(
                PortfolioDB.id == portfolio_id,
                PortfolioDB.user_id == user_id
            ).first()
            
            if not portfolio_db:
                raise ValueError(f"Portfolio {portfolio_id} not found")
            
            # Get positions with current metrics
            positions_with_metrics = self._get_positions_with_metrics(portfolio_db)
            
            # Get performance data
            performance = self._calculate_portfolio_performance(portfolio_db)
            
            # Get recent transactions
            recent_transactions = self._get_recent_transactions(portfolio_db.id, limit=10)
            
            # Get analytics (if available)
            analytics = self._calculate_portfolio_analytics(portfolio_db)
            
            return PortfolioDetails(
                portfolio=self._portfolio_db_to_model(portfolio_db),
                positions=positions_with_metrics,
                performance=performance,
                recent_transactions=recent_transactions,
                analytics=analytics
            )
            
        except Exception as e:
            logger.error(f"Error getting portfolio details: {e}")
            raise
    
    def update_portfolio(self, portfolio_id: int, request: UpdatePortfolioRequest, user_id: str) -> Portfolio:
        """Update portfolio information"""
        try:
            portfolio_db = self.db.query(PortfolioDB).filter(
                PortfolioDB.id == portfolio_id,
                PortfolioDB.user_id == user_id
            ).first()
            
            if not portfolio_db:
                raise ValueError(f"Portfolio {portfolio_id} not found")
            
            # Update fields if provided
            if request.name is not None:
                portfolio_db.name = request.name
            if request.description is not None:
                portfolio_db.description = request.description
            if request.currency is not None:
                portfolio_db.currency = request.currency
            
            portfolio_db.updated_at = func.now()
            
            self.db.commit()
            self.db.refresh(portfolio_db)

            return self._portfolio_db_to_model(portfolio_db)
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error updating portfolio: {e}")
            raise
    
    def delete_portfolio(self, portfolio_id: int, user_id: str) -> bool:
        """Delete a portfolio and all its data"""
        try:
            portfolio_db = self.db.query(PortfolioDB).filter(
                PortfolioDB.id == portfolio_id,
                PortfolioDB.user_id == user_id
            ).first()
            
            if not portfolio_db:
                raise ValueError(f"Portfolio {portfolio_id} not found")
            
            # Delete portfolio (cascade will handle positions and transactions)
            self.db.delete(portfolio_db)
            self.db.commit()

            return True
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error deleting portfolio: {e}")
            raise
    
    # Transaction Management
    
    def add_transaction(self, request: AddTransactionRequest, user_id: str) -> Transaction:
        """Add a new transaction to a portfolio"""
        try:
            # Verify portfolio ownership
            portfolio_db = self.db.query(PortfolioDB).filter(
                PortfolioDB.id == request.portfolio_id,
                PortfolioDB.user_id == user_id
            ).first()
            
            if not portfolio_db:
                raise ValueError(f"Portfolio {request.portfolio_id} not found")
            
            # Calculate total amount
            total_amount = (request.quantity * request.price) + (request.fees or 0)
            
            # Create transaction
            transaction_db = TransactionDB(
                portfolio_id=request.portfolio_id,
                symbol=request.symbol.upper(),
                transaction_type=request.transaction_type.upper(),
                quantity=request.quantity,
                price=request.price,
                fees=request.fees or 0,
                total_amount=total_amount,
                transaction_date=request.transaction_date or datetime.now(),
                notes=request.notes
            )
            
            self.db.add(transaction_db)
            self.db.commit()
            self.db.refresh(transaction_db)
            
            # Update position after transaction
            self._update_position_after_transaction(portfolio_db.id, transaction_db)

            return self._transaction_db_to_model(transaction_db)
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error adding transaction: {e}")
            raise
    
    def get_transaction_history(self, portfolio_id: int, user_id: str, page: int = 1, page_size: int = 50) -> TransactionHistory:
        """Get transaction history for a portfolio"""
        try:
            # Verify portfolio ownership
            portfolio_db = self.db.query(PortfolioDB).filter(
                PortfolioDB.id == portfolio_id,
                PortfolioDB.user_id == user_id
            ).first()
            
            if not portfolio_db:
                raise ValueError(f"Portfolio {portfolio_id} not found")
            
            # Calculate pagination
            offset = (page - 1) * page_size
            
            # Get transactions
            transactions_query = self.db.query(TransactionDB).filter(
                TransactionDB.portfolio_id == portfolio_id
            ).order_by(desc(TransactionDB.transaction_date))
            
            total_count = transactions_query.count()
            transactions_db = transactions_query.offset(offset).limit(page_size).all()
            
            transactions = [self._transaction_db_to_model(t) for t in transactions_db]
            total_pages = (total_count + page_size - 1) // page_size
            
            return TransactionHistory(
                transactions=transactions,
                total_count=total_count,
                page=page,
                page_size=page_size,
                total_pages=total_pages
            )
            
        except Exception as e:
            logger.error(f"Error getting transaction history: {e}")
            raise
    
    # Private helper methods
    
    def _portfolio_db_to_model(self, portfolio_db: PortfolioDB) -> Portfolio:
        """Convert database model to Pydantic model"""
        return Portfolio(
            id=portfolio_db.id,
            user_id=portfolio_db.user_id,
            name=portfolio_db.name,
            description=portfolio_db.description,
            created_at=portfolio_db.created_at,
            updated_at=portfolio_db.updated_at,
            is_default=portfolio_db.is_default,
            currency=portfolio_db.currency
        )
    
    def _position_db_to_model(self, position_db: PositionDB) -> Position:
        """Convert database model to Pydantic model"""
        return Position(
            id=position_db.id,
            portfolio_id=position_db.portfolio_id,
            symbol=position_db.symbol,
            quantity=position_db.quantity,
            average_price=position_db.average_price,
            current_price=position_db.current_price,
            total_value=position_db.total_value,
            unrealized_pnl=position_db.unrealized_pnl,
            unrealized_pnl_percent=position_db.unrealized_pnl_percent,
            created_at=position_db.created_at,
            updated_at=position_db.updated_at
        )
    
    def _transaction_db_to_model(self, transaction_db: TransactionDB) -> Transaction:
        """Convert database model to Pydantic model"""
        return Transaction(
            id=transaction_db.id,
            portfolio_id=transaction_db.portfolio_id,
            symbol=transaction_db.symbol,
            transaction_type=transaction_db.transaction_type,
            quantity=transaction_db.quantity,
            price=transaction_db.price,
            fees=transaction_db.fees,
            total_amount=transaction_db.total_amount,
            transaction_date=transaction_db.transaction_date,
            notes=transaction_db.notes,
            created_at=transaction_db.created_at
        )
    
    def _calculate_portfolio_summary(self, portfolio_db: PortfolioDB) -> PortfolioSummary:
        """Calculate portfolio summary metrics"""
        try:
            # Get all positions for this portfolio
            positions = self.db.query(PositionDB).filter(PositionDB.portfolio_id == portfolio_db.id).all()
            
            total_value = 0
            total_cost = 0
            day_change = 0
            day_change_percent = 0
            
            for position in positions:
                # Update current price
                current_price = self._get_current_stock_price(position.symbol)
                if current_price:
                    position.current_price = current_price
                    position.total_value = position.quantity * current_price
                    position.unrealized_pnl = position.total_value - (position.quantity * position.average_price)
                    position.unrealized_pnl_percent = (position.unrealized_pnl / (position.quantity * position.average_price)) * 100
                    
                    total_value += position.total_value
                    total_cost += position.quantity * position.average_price
                    
                    # Calculate day change (simplified - would need historical data for accurate calculation)
                    day_change += position.unrealized_pnl * 0.01  # Mock 1% change
            
            total_pnl = total_value - total_cost
            total_pnl_percent = (total_pnl / total_cost * 100) if total_cost > 0 else 0
            day_change_percent = (day_change / total_value * 100) if total_value > 0 else 0
            
            # Update database
            self.db.commit()
            
            return PortfolioSummary(
                portfolio=self._portfolio_db_to_model(portfolio_db),
                positions_count=len(positions),
                total_value=total_value,
                total_cost=total_cost,
                total_pnl=total_pnl,
                total_pnl_percent=total_pnl_percent,
                day_change=day_change,
                day_change_percent=day_change_percent
            )
            
        except Exception as e:
            logger.error(f"Error calculating portfolio summary: {e}")
            # Return basic summary on error
            return PortfolioSummary(
                portfolio=self._portfolio_db_to_model(portfolio_db),
                positions_count=0,
                total_value=0,
                total_cost=0,
                total_pnl=0,
                total_pnl_percent=0,
                day_change=0,
                day_change_percent=0
            )
    
    def _get_positions_with_metrics(self, portfolio_db: PortfolioDB) -> List[PositionWithMetrics]:
        """Get positions with calculated metrics"""
        positions_db = self.db.query(PositionDB).filter(PositionDB.portfolio_id == portfolio_db.id).all()
        
        positions_with_metrics = []
        total_portfolio_value = sum(p.total_value or 0 for p in positions_db)
        
        for position_db in positions_db:
            # Calculate allocation percentage
            allocation_percent = (position_db.total_value / total_portfolio_value * 100) if total_portfolio_value > 0 else 0
            
            # Mock day change calculation (would need historical data for accuracy)
            day_change = position_db.unrealized_pnl * 0.01 if position_db.unrealized_pnl else 0
            day_change_percent = (day_change / position_db.total_value * 100) if position_db.total_value else 0
            
            position_with_metrics = PositionWithMetrics(
                position=self._position_db_to_model(position_db),
                day_change=day_change,
                day_change_percent=day_change_percent,
                allocation_percent=allocation_percent
            )
            
            positions_with_metrics.append(position_with_metrics)
        
        return positions_with_metrics
    
    def _calculate_portfolio_performance(self, portfolio_db: PortfolioDB) -> PortfolioPerformance:
        """Calculate comprehensive portfolio performance metrics"""
        positions = self.db.query(PositionDB).filter(PositionDB.portfolio_id == portfolio_db.id).all()
        
        total_value = sum(p.total_value or 0 for p in positions)
        total_cost = sum(p.quantity * p.average_price for p in positions)
        total_pnl = total_value - total_cost
        total_pnl_percent = (total_pnl / total_cost * 100) if total_cost > 0 else 0
        
        # Mock historical performance (would need historical data for accuracy)
        day_change = total_pnl * 0.01
        week_change = total_pnl * 0.05
        month_change = total_pnl * 0.1
        year_change = total_pnl * 0.2
        
        return PortfolioPerformance(
            portfolio_id=portfolio_db.id,
            total_value=total_value,
            total_cost=total_cost,
            total_pnl=total_pnl,
            total_pnl_percent=total_pnl_percent,
            day_change=day_change,
            day_change_percent=(day_change / total_value * 100) if total_value > 0 else 0,
            week_change=week_change,
            week_change_percent=(week_change / total_value * 100) if total_value > 0 else 0,
            month_change=month_change,
            month_change_percent=(month_change / total_value * 100) if total_value > 0 else 0,
            year_change=year_change,
            year_change_percent=(year_change / total_value * 100) if total_value > 0 else 0,
            calculated_at=datetime.now()
        )
    
    def _get_recent_transactions(self, portfolio_id: int, limit: int = 10) -> List[Transaction]:
        """Get recent transactions for a portfolio"""
        transactions_db = self.db.query(TransactionDB).filter(
            TransactionDB.portfolio_id == portfolio_id
        ).order_by(desc(TransactionDB.transaction_date)).limit(limit).all()
        
        return [self._transaction_db_to_model(t) for t in transactions_db]
    
    def _calculate_portfolio_analytics(self, portfolio_db: PortfolioDB) -> Optional[PortfolioAnalytics]:
        """Calculate advanced portfolio analytics"""
        # This would implement more sophisticated analytics
        # For now, return basic analytics
        positions = self.db.query(PositionDB).filter(PositionDB.portfolio_id == portfolio_db.id).all()
        
        if not positions:
            return None
        
        # Calculate sector allocation (simplified - would need actual sector data)
        sector_allocation = {}
        for position in positions:
            # Mock sector assignment based on symbol
            sector = self._get_stock_sector(position.symbol)
            sector_allocation[sector] = sector_allocation.get(sector, 0) + (position.total_value or 0)
        
        # Normalize sector allocation to percentages
        total_value = sum(sector_allocation.values())
        if total_value > 0:
            sector_allocation = {k: (v / total_value * 100) for k, v in sector_allocation.items()}
        
        return PortfolioAnalytics(
            portfolio_id=portfolio_db.id,
            diversification_ratio=len(sector_allocation) / len(positions) if positions else 0,
            sector_allocation=sector_allocation,
            calculated_at=datetime.now()
        )
    
    def _update_position_after_transaction(self, portfolio_id: int, transaction_db: TransactionDB):
        """Update position after a transaction"""
        try:
            # Find existing position
            position_db = self.db.query(PositionDB).filter(
                PositionDB.portfolio_id == portfolio_id,
                PositionDB.symbol == transaction_db.symbol
            ).first()
            
            if transaction_db.transaction_type == "BUY":
                if position_db:
                    # Update existing position
                    new_quantity = position_db.quantity + transaction_db.quantity
                    new_total_cost = (position_db.quantity * position_db.average_price) + transaction_db.total_amount
                    new_average_price = new_total_cost / new_quantity
                    
                    position_db.quantity = new_quantity
                    position_db.average_price = new_average_price
                else:
                    # Create new position
                    position_db = PositionDB(
                        portfolio_id=portfolio_id,
                        symbol=transaction_db.symbol,
                        quantity=transaction_db.quantity,
                        average_price=transaction_db.price
                    )
                    self.db.add(position_db)
            
            elif transaction_db.transaction_type == "SELL":
                if position_db:
                    # Update position after sell
                    new_quantity = position_db.quantity - transaction_db.quantity
                    if new_quantity <= 0:
                        # Remove position if fully sold
                        self.db.delete(position_db)
                    else:
                        position_db.quantity = new_quantity
                        # Keep average price the same for partial sells
            
            self.db.commit()
            
        except Exception as e:
            logger.error(f"Error updating position after transaction: {e}")
            raise
    
    def _get_current_stock_price(self, symbol: str) -> Optional[float]:
        """Get current stock price"""
        try:
            result = get_stock_price.invoke({"symbol": symbol})
            return result.get("current_price")
        except Exception as e:
            logger.error(f"Error getting stock price for {symbol}: {e}")
            return None
    
    def _get_stock_sector(self, symbol: str) -> str:
        """Get stock sector (simplified mapping)"""
        # This is a simplified mapping - in production, you'd use a proper sector classification
        sector_map = {
            "AAPL": "Technology", "MSFT": "Technology", "GOOGL": "Technology",
            "TSLA": "Automotive", "NVDA": "Technology", "META": "Technology",
            "AMZN": "Consumer Discretionary", "NFLX": "Communication Services",
            "JPM": "Financial", "BAC": "Financial", "WMT": "Consumer Staples"
        }
        return sector_map.get(symbol, "Other")

