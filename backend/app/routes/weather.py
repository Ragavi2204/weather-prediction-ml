import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import StandardResponse, WeatherCurrentResponse, WeatherHourlyResponse, WeatherHourlyItem
from services.weather_service import fetch_current_weather, fetch_hourly_weather
from typing import List

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/current/{city}", response_model=StandardResponse[WeatherCurrentResponse])
async def get_current_weather(city: str, db: Session = Depends(get_db)):
    """Fetch current weather from OpenWeatherMap."""
    try:
        data = await fetch_current_weather(city=city, db=db)
        if not data:
            raise HTTPException(status_code=404, detail=f"City '{city}' not found")
        return {"success": True, "message": "Current weather fetched", "data": data}
    except HTTPException:
        raise  # Re-raise FastAPI HTTP exceptions as-is (404, 401, etc)
    except Exception as e:
        logger.error(f"[Weather Route] Error for '{city}': {e}")
        raise HTTPException(status_code=500, detail=f"Weather service error: {str(e)}")


@router.get("/hourly/{city}", response_model=StandardResponse[WeatherHourlyResponse])
async def get_hourly_weather(city: str):
    """Fetch hourly forecast from OpenWeatherMap."""
    try:
        data = await fetch_hourly_weather(city=city)
        if not data:
            raise HTTPException(status_code=404, detail=f"Forecast for '{city}' not found")
        return {"success": True, "message": "Hourly forecast fetched", "data": data}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[Forecast Route] Error for '{city}': {e}")
        raise HTTPException(status_code=500, detail=f"Forecast service error: {str(e)}")


@router.get("/history/{city}")
async def get_weather_history(city: str, limit: int = 10, db: Session = Depends(get_db)):
    """Return past weather data stored in MySQL (optional)."""
    if db is None:
        return {"success": True, "message": "DB not available", "data": []}
    try:
        from app.models import WeatherRecord
        records = db.query(WeatherRecord).filter(
            WeatherRecord.city.ilike(city)
        ).order_by(WeatherRecord.timestamp.desc()).limit(limit).all()
        return {"success": True, "message": "History fetched", "data": records}
    except Exception as e:
        logger.warning(f"[History Route] DB error: {e}")
        return {"success": True, "message": "History unavailable", "data": []}


@router.get("/air-quality/{city}")
async def get_air_quality(city: str):
    """Fetch air quality from OpenWeatherMap."""
    try:
        from services.weather_service import fetch_air_quality
        data = await fetch_air_quality(city)
        if not data:
            raise HTTPException(status_code=404, detail="Air quality not found for city")
        return {"success": True, "message": "Air quality fetched", "data": data}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[AQI Route] Error for '{city}': {e}")
        raise HTTPException(status_code=500, detail=f"AQI service error: {str(e)}")


@router.post("/insight")
async def get_ai_insight(data: dict):
    """Fetch AI summary insight based on weather data."""
    try:
        from services.chatbot_service import get_weather_insight
        insight = await get_weather_insight(data)
        return {"success": True, "message": "Insight fetched", "data": {"insight": insight}}
    except Exception as e:
        logger.error(f"[Insight Route] Error: {e}")
        city = data.get("city", "your city")
        temp = data.get("temp", "--")
        cond = data.get("condition", "current conditions")
        return {"success": True, "message": "Fallback insight", "data": {"insight": f"In {city}, it's {temp}°C with {cond}."}}
