import os
import torch
from sqlalchemy.orm import Session
from app.models import Prediction
import datetime

# Determine path to the model file
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(os.path.dirname(current_dir)) # Up 2: backend -> project root
MODEL_PATH = os.path.join(project_root, 'ml', 'weather_lstm_model.pt')

def get_predictions(city: str, db: Session):
    # Dummy current data as baseline
    base_temp = 22.0
    base_humidity = 60.0
    
    # Check if model exists
    if os.path.exists(MODEL_PATH):
        try:
            model = torch.load(MODEL_PATH)
            model.eval()
            print("Successfully loaded PyTorch LSTM Model.")
            # In a real scenario, you'd pass standardized sequence of recent data points
            # to model(input_seq)
        except Exception as e:
            print(f"Error evaluating model: {e}")
            
    # Mock fallback / model stand-in logic if model doesn't exist or isn't fully wired
    # simulating an expected output series for 7 days
    results = []
    today = datetime.datetime.utcnow()
    
    for i in range(1, 8):
        pred_date = today + datetime.timedelta(days=i)
        
        # simulated "prediction" varying slightly over time
        pred_temp = base_temp + (i % 3) * 1.5 - (i % 2) * 0.5
        pred_humidity = base_humidity + (i % 2) * 5.0
        
        confidence = 98 - (i * 2) # confidence drops slightly for further days
        
        # basic condition logic based on fake humidity/temp
        condition = "Sunny"
        if pred_humidity > 70:
            condition = "Rain"
        elif pred_humidity > 60:
            condition = "Partly Cloudy"
            
        record = Prediction(
            city=city,
            date=pred_date,
            predicted_temperature=pred_temp,
            predicted_humidity=pred_humidity,
            confidence_score=confidence
        )
        db.add(record)
        
        results.append({
            "date": pred_date.isoformat(),
            "temperature": round(pred_temp, 1),
            "humidity": round(pred_humidity, 1),
            "condition": condition,
            "confidence_score": confidence
        })
        
    db.commit()
    
    return {
        "city": city,
        "predictions": results
    }
