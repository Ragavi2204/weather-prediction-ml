from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import StandardResponse, PredictionResponse
from app.services.prediction_service import get_predictions

router = APIRouter()

@router.get("/{city}", response_model=StandardResponse[PredictionResponse])
def predict_weather(city: str, db: Session = Depends(get_db)):
    """Return 7-day ML prediction for the given city."""
    data = get_predictions(city=city, db=db)
    return {"success": True, "message": "Predictions fetched", "data": data}
