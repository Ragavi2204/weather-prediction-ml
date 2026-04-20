import asyncio
import httpx

# Assumes server is running on port 8010
BASE_URL = "http://localhost:8010/api/weather/alerts"

async def verify_alerts(city):
    print(f"\n🔍 Verifying Alerts for: {city}")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{BASE_URL}/{city}")
            if response.status_code == 200:
                data = response.json()
                alerts = data.get("data", [])
                print(f"✅ Found {len(alerts)} alerts.")
                for a in alerts:
                    print(f"   - [{a['type']}] {a['severity']}: {a['message']}")
            else:
                print(f"❌ Error {response.status_code}: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")

async def run_verification():
    # Test with a city likely to have heat (like Chennai usually handles it in my fallback) 
    # Or just use the mock logic if offline.
    await verify_alerts("Chennai")
    await verify_alerts("Ooty")

if __name__ == "__main__":
    asyncio.run(run_verification())
