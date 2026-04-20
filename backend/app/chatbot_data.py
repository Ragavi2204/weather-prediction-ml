# Advanced English Weather Knowledge Base
# Strict Rule: Chatbot Always Responds in English

FIXED_CITY_DATA = {
    "chennai": {"temp": 34, "condition": "Cloudy ☁️", "humidity": "78%", "rain": "20%", "type": "warm"},
    "madurai": {"temp": 36, "condition": "Sunny ☀️", "humidity": "65%", "rain": "5%", "type": "hot"},
    "sivakasi": {"temp": 35, "condition": "Hot 🔥", "humidity": "60%", "rain": "0%", "type": "hot"},
    "ooty": {"temp": 12, "condition": "Foggy 🌫️", "humidity": "85%", "rain": "40%", "type": "cold"},
    "trichy": {"temp": 32, "condition": "Warm ⛅", "humidity": "72%", "rain": "15%", "type": "warm"},
    "paris": {"temp": 22, "condition": "Mild ⛅", "humidity": "50%", "rain": "10%", "type": "moderate"},
    "london": {"temp": 16, "condition": "Rainy 🌧️", "humidity": "80%", "rain": "80%", "type": "cold"},
    "tokyo": {"temp": 25, "condition": "Clear ☀️", "humidity": "55%", "rain": "5%", "type": "moderate"},
    "new york": {"temp": 18, "condition": "Breezy 🍃", "humidity": "45%", "rain": "0%", "type": "moderate"},
    "default": {"temp": 25, "condition": "Moderate ⛅", "humidity": "60%", "rain": "10%", "type": "moderate"}
}

# Extensive Intent Mapping for smarter detection
INTENT_MAP = {
    "humidity": ["humidity", "humid", "moisture", "eerapadham"],
    "rain": ["rain", "rainy", "mazhai", "rain forecast", "umbrella"],
    "advice": ["jacket", "clothes", "wear", "dress", "trip", "suggestion", "advice", "travel"],
    "temperature": ["temp", "temperature", "heat", "cold", "hot", "degree", "celsius"],
    "general": ["how is the weather", "weather report", "today's forecast", "climate"]
}

# Robust English Responses (Strict partitioning)
RESPONSES = {
    "weather_basic": "The weather in {city} is {condition} with {temp}°C.",
    "humidity": "The humidity in {city} is currently around {hum}.",
    "rain_high": "Yes, it is {condition} in {city} with a {rain} chance of rain. I suggest carrying an umbrella! ☔",
    "rain_low": "No major rain expected in {city}. It's currently {condition}.",
    "advice_cold": "Ooty and similar cold places require warm gear. Yes, Ooty is usually cold. Carry a jacket. 🧥",
    "advice_hot": "It's quite hot in {city}. Wear light cotton clothes and stay hydrated! 🥤",
    "advice_mod": "The weather in {city} is pleasant. Dressing comfortably is fine.",
    "fallback": "Sorry, I didn’t understand. Please ask about weather or a city.",
    "need_city": "Which city are you asking about? 🌍"
}

KNOWN_CITIES_LIST = ["chennai", "madurai", "sivakasi", "ooty", "trichy", "paris", "london", "tokyo", "new york", "mumbai", "delhi", "bangalore"]
