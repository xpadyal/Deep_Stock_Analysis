"""
Database models and connection for Portfolio Management
Using Supabase PostgreSQL with SQLAlchemy
"""

from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from sqlalchemy.sql import func
from datetime import datetime
import os

# Supabase database configuration
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://your-project.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "your-anon-key")
DATABASE_URL = os.getenv("DATABASE_URL", f"postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres")

# Create engine and session
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class PortfolioDB(Base):
    """Portfolio database model"""
    __tablename__ = "portfolios"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, nullable=False, index=True)  # Will be implemented with auth
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    currency = Column(String, default="USD")
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    positions = relationship("PositionDB", back_populates="portfolio", cascade="all, delete-orphan")
    transactions = relationship("TransactionDB", back_populates="portfolio", cascade="all, delete-orphan")
    
    # Indexes for performance
    __table_args__ = (
        Index('idx_user_id_name', 'user_id', 'name'),
    )

class PositionDB(Base):
    """Position database model"""
    __tablename__ = "positions"
    
    id = Column(Integer, primary_key=True, index=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id"), nullable=False)
    symbol = Column(String, nullable=False)
    quantity = Column(Float, nullable=False)
    average_price = Column(Float, nullable=False)
    current_price = Column(Float, nullable=True)
    total_value = Column(Float, nullable=True)
    unrealized_pnl = Column(Float, nullable=True)
    unrealized_pnl_percent = Column(Float, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    portfolio = relationship("PortfolioDB", back_populates="positions")
    
    # Indexes for performance
    __table_args__ = (
        Index('idx_portfolio_symbol', 'portfolio_id', 'symbol'),
    )

class TransactionDB(Base):
    """Transaction database model"""
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id"), nullable=False)
    symbol = Column(String, nullable=False)
    transaction_type = Column(String, nullable=False)  # BUY, SELL, DIVIDEND, SPLIT
    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=False)
    fees = Column(Float, default=0.0)
    total_amount = Column(Float, nullable=False)
    transaction_date = Column(DateTime, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    portfolio = relationship("PortfolioDB", back_populates="transactions")
    
    # Indexes for performance
    __table_args__ = (
        Index('idx_portfolio_date', 'portfolio_id', 'transaction_date'),
        Index('idx_symbol_date', 'symbol', 'transaction_date'),
    )

class PortfolioPerformanceDB(Base):
    """Portfolio performance database model"""
    __tablename__ = "portfolio_performance"
    
    id = Column(Integer, primary_key=True, index=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id"), nullable=False)
    total_value = Column(Float, nullable=False)
    total_cost = Column(Float, nullable=False)
    total_pnl = Column(Float, nullable=False)
    total_pnl_percent = Column(Float, nullable=False)
    day_change = Column(Float, nullable=False)
    day_change_percent = Column(Float, nullable=False)
    week_change = Column(Float, nullable=False)
    week_change_percent = Column(Float, nullable=False)
    month_change = Column(Float, nullable=False)
    month_change_percent = Column(Float, nullable=False)
    year_change = Column(Float, nullable=False)
    year_change_percent = Column(Float, nullable=False)
    calculated_at = Column(DateTime, default=func.now())
    
    # Indexes for performance
    __table_args__ = (
        Index('idx_portfolio_calculated', 'portfolio_id', 'calculated_at'),
    )

# Database utility functions
def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """Create all database tables"""
    Base.metadata.create_all(bind=engine)

def drop_tables():
    """Drop all database tables (use with caution)"""
    Base.metadata.drop_all(bind=engine)

# Supabase client for direct operations if needed
try:
    from supabase import create_client, Client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
except ImportError:

    supabase = None

