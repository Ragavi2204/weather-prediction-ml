import logging
from fastapi import APIRouter
from typing import List
from app.schemas import StandardResponse, WeatherAlert
from services.weather_service import get_weather_alerts

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/{city}", response_model=StandardResponse[List[WeatherAlert]])
async def get_alerts(city: str):
    """Returns active weather alerts for a given city. Returns empty list on error."""
    try:
        alerts = await get_weather_alerts(city)
        return {
            "success": True,
            "message": f"Found {len(alerts)} alerts" if alerts else "No active alerts",
            "data": alerts
        }
    except Exception as e:
        logger.warning(f"[Alerts] Could not fetch alerts for '{city}': {e}")
        return {
            "success": True,
            "message": "No active alerts",
            "data": []
        }
