#!/usr/bin/env python3
"""
Database setup script for Portfolio Management
Creates all necessary tables in Supabase PostgreSQL
"""

import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import create_tables, engine
from sqlalchemy import text

def setup_database():
    """Initialize the database with all required tables"""

    try:
        # Create all tables

        create_tables()

        # Test database connection

        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))

    except Exception as e:

        return False
    
    return True

if __name__ == "__main__":
    setup_database()

