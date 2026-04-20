import httpx
try:
    print(httpx.get('https://api.openweathermap.org/data/2.5/weather?q=Chennai&appid=bd5e378503939ddaee76f12ad7a97608&units=metric', timeout=10.0))
except Exception as e:
    print("ERROR TYPE:", type(e).__name__)
    print("ERROR MSG:", e)
