from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime

class WeatherRecord(Base):
    __tablename__ = "weather_records"

    id = Column(Integer, primary_key=True, index=True)
    city = Column(String(100), index=True, nullable=False)
    temperature = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    wind_speed = Column(Float, nullable=False)
    precipitation = Column(Float, nullable=True)
    condition = Column(String(50), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Optional relationship to predictions (one-to-many)
    predictions = relationship("Prediction", back_populates="weather_record")

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    city = Column(String(100), index=True, nullable=False)
    date = Column(DateTime, nullable=False)
    predicted_temperature = Column(Float, nullable=False)
    predicted_humidity = Column(Float, nullable=False)
    confidence_score = Column(Float, nullable=False)
    # Reference to the weather record that generated this prediction (optional)
    weather_record_id = Column(Integer, ForeignKey('weather_records.id'), nullable=True)
    weather_record = relationship("WeatherRecord", back_populates="predictions")
