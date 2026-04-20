from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, TypeVar, Generic

T = TypeVar('T')

class StandardResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Success"
    data: Optional[T] = None

class WeatherCurrentResponse(BaseModel):
    city: str
    temperature: float
    condition: str
    high: float
    low: float
    feels_like: float
    humidity: float
    wind_speed: float
    sunrise: str
    sunset: str
    confidence: float

class WeatherHourlyItem(BaseModel):
    time: str
    temperature: float
    condition: str

class WeatherHourlyResponse(BaseModel):
    city: str
    forecast: List[WeatherHourlyItem]

class PredictionItem(BaseModel):
    date: str
    temperature: float
    humidity: float
    condition: str
    confidence_score: float

class PredictionResponse(BaseModel):
    city: str
    predictions: List[PredictionItem]

class ChatRequest(BaseModel):
    message: str
    city: Optional[str] = None
    weatherData: Optional[dict] = None
    language: Optional[str] = "en"

class ChatResponse(BaseModel):
    reply: str

class WeatherAlert(BaseModel):
    type: str # 'HEAT', 'RAIN', 'AQI', 'STORM'
    severity: str # 'LOW', 'MEDIUM', 'HIGH'
    message: str
    advice: str

