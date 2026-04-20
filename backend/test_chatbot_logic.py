import asyncio
import sys
import os

# Add parent directory to sys.path to allow imports from root
sys.path.append(os.getcwd())

from services.chatbot_service import get_chat_response

async def main():
    print("\n🚀 WeatherAI LOGIC VERIFICATION 🚀")
    
    print("\n🧪 TEST 1: Location Extraction (Ootu -> Ooty)")
    mock_data = {"city": "Chennai", "temperature": 32, "condition": "Sunny"}
    reply = await get_chat_response(
        message="Ootu-la weather eppadi iruku?", 
        weather_data=mock_data
    )
    print(f"✅ REPLY: {reply}")

    print("\n🧪 TEST 2: Hydration Advice (>30C)")
    mock_data = {"city": "Sivakasi", "temperature": 38, "condition": "Heatwave"}
    reply = await get_chat_response(
        message="Should I go out now?", 
        weather_data=mock_data
    )
    print(f"✅ REPLY: {reply}")

if __name__ == "__main__":
    asyncio.run(main())
