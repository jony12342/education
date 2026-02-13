"""
Database configuration and session management.
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy import Column as _Column, Integer as _Integer, String as _String, Boolean as _Boolean, \
                         DateTime as _DateTime, Date as _Date, Text as _Text, \
                         ForeignKey as _ForeignKey
from typing import Generator
from contextlib import contextmanager

from app.core.config import settings

# 禁用所有外键约束（提升性能，使用索引代替）
_original_foreignkey = _ForeignKey

def ForeignKey(*args, **kwargs):
    """Wrapper that disables FK constraints"""
    kwargs['ondelete'] = None
    kwargs['onupdate'] = None
    kwargs['deferrable'] = True
    return _original_foreignkey(*args, **kwargs)

# Re-export with wrapped version
Column = _Column
Integer = _Integer
String = _String
Boolean = _Boolean
DateTime = _DateTime
Date = _Date
Text = _Text
ForeignKey = _ForeignKey

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_size=settings.DB_POOL_SIZE,
    max_overflow=settings.DB_MAX_OVERFLOW,
    pool_timeout=settings.DB_POOL_TIMEOUT,
    pool_recycle=settings.DB_POOL_RECYCLE,
    pool_pre_ping=True,
    echo=settings.DEBUG,
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create base class for models
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    Dependency function to get database session.

    Yields:
        Session: Database session
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def get_db_context() -> Generator[Session, None, None]:
    """
    Context manager for database session.

    Yields:
        Session: Database session
    """
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def init_db():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)


def drop_db():
    """Drop all database tables."""
    Base.metadata.drop_all(bind=engine)
