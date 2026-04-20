import asyncio
import httpx
import json
from datetime import datetime

# URL for testing (Assumes the server is running on port 8010)
BASE_URL = "http://localhost:8010/api"

async def test_case(name, payload):
    print(f"\n🧪 TEST CASE: {name}")
    print(f"Message: {payload.get('message')}")
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(f"{BASE_URL}/chat", json=payload)
            if response.status_code == 200:
                data = response.json()
                reply = data.get("data", "")
                print(f"✅ REPLY: {reply}")
            else:
                print(f"❌ ERROR: Status {response.status_code} - {response.text}")
    except Exception as e:
        print(f"❌ EXCEPTION: {e}")

async def run_verification():
    print("🚀 WeatherAI EXCELLENCE VERIFICATION 🚀")
    print("=======================================")

    # Mock Dashboard Data
    dash_data = {
        "city": "Chennai",
        "temperature": 32,
        "condition": "Sunny",
        "humidity": 70,
        "wind_speed": 10,
        "rain_chance": "5%"
    }

    test_cases = [
        {
            "name": "Location Priority (Mentioned Ooty)",
            "payload": {
                "message": "Enna dress podalam Ooty-ku?", # Tanglish
                "weather_data": dash_data
            }
        },
        {
            "name": "Hydration Advice (>30C)",
            "payload": {
                "message": "Should I go for a run in Chennai?",
                "weather_data": dash_data
            }
        },
        {
            "name": "Cold Cold Advice (<20C Detection)",
            "payload": {
                "message": "What should I wear in London right now?", # Auto-fetches live data
                "weather_data": dash_data
            }
        },
        {
            "name": "Multi-City Rejection",
            "payload": {
                "message": "Chennai-la weather eppadi iruku? What about Ooty?",
                "weather_data": dash_data
            }
        },
        {
            "name": "Contextual History Persistence",
            "payload": {
                "message": "Actually, enake andha advice venum.", # User refers to previous context (needs history)
                "weather_data": dash_data,
                "history": [
                    {"role": "user", "text": "Chennai-la nalla veyil adikkudhu."},
                    {"role": "ai", "text": "Adhu theriyudhu. Stay hydrated and drink plenty of water!"}
                ]
            }
        }
    ]

    for tc in test_cases:
        await test_case(tc["name"], tc["payload"])

if __name__ == "__main__":
    asyncio.run(run_verification())
