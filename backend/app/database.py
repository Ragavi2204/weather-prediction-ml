from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os
from app.config import MYSQL_USER, MYSQL_PASSWORD, MYSQL_HOST, MYSQL_PORT, MYSQL_DB
import logging

logger = logging.getLogger(__name__)

DATABASE_URL = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}"

# ✅ Make DB connection fully optional — if MySQL is not running, app still works
engine = None
SessionLocal = None

try:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args={"connect_timeout": 5})
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    logger.info("✅ MySQL connected successfully.")
except Exception as e:
    logger.warning(f"⚠️ MySQL unavailable: {e}. Running in API-only mode (no DB persistence).")

Base = declarative_base()

def get_db():
    """Yield a DB session if MySQL is available, else yield None."""
    if SessionLocal is None:
        yield None
        return
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        logger.error(f"DB session error: {e}")
        db.rollback()
        yield None
    finally:
        db.close()
