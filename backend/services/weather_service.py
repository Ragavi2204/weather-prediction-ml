import os
import logging
import httpx
from datetime import datetime
from dotenv import load_dotenv

try:
    from app.models import WeatherRecord
except ImportError:
    WeatherRecord = None

load_dotenv()

logger = logging.getLogger(__name__)
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", "")
BASE_URL = "https://api.openweathermap.org/data/2.5"


def _check_api_key():
    from fastapi import HTTPException
    if not WEATHER_API_KEY:
        raise HTTPException(status_code=401, detail="OpenWeatherMap API key is missing. Set WEATHER_API_KEY in .env")


# ─────────────────────────────────────────
# Current Weather (Async)
# ─────────────────────────────────────────
async def fetch_current_weather(city: str, db=None):
    _check_api_key()
    url = BASE_URL + "/weather"
    params = {"q": city, "appid": WEATHER_API_KEY, "units": "metric"}
    logger.info(f"[Weather] Fetching current weather for '{city}'...")

    try:
        async with httpx.AsyncClient(timeout=6.0) as http:
            response = await http.get(url, params=params)

        if response.status_code == 404:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail=f"City '{city}' not found")

        response.raise_for_status()
        data = response.json()

        weather_resp = {
            "city": data["name"],
            "temperature": data["main"]["temp"],
            "condition": data["weather"][0]["main"],
            "description": data["weather"][0]["description"],
            "high": data["main"]["temp_max"],
            "low": data["main"]["temp_min"],
            "feels_like": data["main"]["feels_like"],
            "humidity": data["main"]["humidity"],
            "wind_speed": data["wind"]["speed"],
            "sunrise": datetime.fromtimestamp(data["sys"]["sunrise"]).strftime('%I:%M %p'),
            "sunset": datetime.fromtimestamp(data["sys"]["sunset"]).strftime('%I:%M %p'),
            "confidence": 98.5,
            "offline": False
        }

        # Save to DB (optional — skipped if db is None or WeatherRecord unavailable)
        if db and WeatherRecord:
            try:
                record = WeatherRecord(
                    city=weather_resp["city"],
                    temperature=weather_resp["temperature"],
                    humidity=weather_resp["humidity"],
                    wind_speed=weather_resp["wind_speed"],
                    condition=weather_resp["condition"],
                )
                db.add(record)
                db.commit()
            except Exception as db_err:
                logger.warning(f"[Weather] DB save skipped: {db_err}")
                try:
                    db.rollback()
                except Exception:
                    pass

        return weather_resp

    except httpx.TimeoutException:
        logger.error(f"[Weather] Timeout for '{city}'.")
        raise
    except Exception as e:
        logger.error(f"[Weather] Error for '{city}': {e}")
        raise


# ─────────────────────────────────────────
# Hourly Forecast (Async)
# ─────────────────────────────────────────
async def fetch_hourly_weather(city: str):
    _check_api_key()
    url = BASE_URL + "/forecast"
    params = {"q": city, "appid": WEATHER_API_KEY, "units": "metric"}

    try:
        async with httpx.AsyncClient(timeout=6.0) as http:
            response = await http.get(url, params=params)

        if response.status_code == 404:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail=f"City '{city}' not found")

        response.raise_for_status()
        data = response.json()

        forecast = []
        for item in data["list"][:8]:
            forecast.append({
                "time": datetime.fromtimestamp(item["dt"]).strftime('%I %p'),
                "temperature": item["main"]["temp"],
                "condition": item["weather"][0]["main"]
            })
        return {"city": data["city"]["name"], "forecast": forecast, "offline": False}

    except Exception as e:
        logger.error(f"[Weather] Forecast Error for '{city}': {e}")
        raise


# ─────────────────────────────────────────
# Air Quality (Async)
# ─────────────────────────────────────────
async def fetch_air_quality(city: str):
    _check_api_key()
    try:
        # Step 1: Geocode
        async with httpx.AsyncClient(timeout=6.0) as http:
            geo_res = await http.get(
                "http://api.openweathermap.org/geo/1.0/direct",
                params={"q": city, "limit": 1, "appid": WEATHER_API_KEY}
            )
            geo_res.raise_for_status()
            geo_data = geo_res.json()

        if not geo_data:
            raise ValueError("City not found")

        lat, lon = geo_data[0]["lat"], geo_data[0]["lon"]

        # Step 2: AQI
        async with httpx.AsyncClient(timeout=6.0) as http:
            aq_res = await http.get(
                "http://api.openweathermap.org/data/2.5/air_pollution",
                params={"lat": lat, "lon": lon, "appid": WEATHER_API_KEY}
            )
            aq_res.raise_for_status()

        return {"city": city.capitalize(), "list": aq_res.json()["list"], "offline": False}

    except Exception as e:
        logger.error(f"[Weather] AQI Error for '{city}': {e}")
        raise


# ─────────────────────────────────────────
# Weather Alerts (Async)
# ─────────────────────────────────────────
async def get_weather_alerts(city: str) -> list:
    """Detects extreme conditions and returns a list of WeatherAlerts."""
    alerts = []

    try:
        weather = await fetch_current_weather(city)
    except Exception:
        return []  # No weather data → no alerts

    # Heat Check
    temp = weather.get("temperature", 0)
    if temp >= 38:
        alerts.append({
            "type": "HEAT",
            "severity": "HIGH",
            "message": f"Extreme Heat Warning in {city}: {temp}°C",
            "advice": "Mandatory hydration. Avoid outdoor activity between 11 AM and 4 PM."
        })
    elif temp >= 35:
        alerts.append({
            "type": "HEAT",
            "severity": "MEDIUM",
            "message": f"High Temperature Alert: {temp}°C",
            "advice": "Stay hydrated and seek shade where possible."
        })

    # Rain Check
    condition = weather.get("condition", "").lower()
    if "rain" in condition or "thunderstorm" in condition:
        alerts.append({
            "type": "RAIN",
            "severity": "MEDIUM",
            "message": f"Rainfall detected: {condition.capitalize()}",
            "advice": "Carry an umbrella. Expect minor traffic delays."
        })

    # AQI Check (optional — skip if fails)
    try:
        aqi_data = await fetch_air_quality(city)
        aqi = aqi_data.get("list", [{}])[0].get("main", {}).get("aqi", 1)
        if aqi >= 4:
            alerts.append({
                "type": "AQI",
                "severity": "HIGH",
                "message": "Dangerous Air Quality detected.",
                "advice": "Wear a mask (N95) outdoors. Avoid strenuous exercise."
            })
        elif aqi == 3:
            alerts.append({
                "type": "AQI",
                "severity": "MEDIUM",
                "message": "Moderate Air Pollution.",
                "advice": "Sensitive individuals should limit prolonged outdoor exposure."
            })
    except Exception:
        pass  # AQI failure doesn't block weather alerts

    return alerts
