import logging
import re
from services.weather_service import fetch_current_weather

logger = logging.getLogger(__name__)

# Fallback System
FALLBACKS = {
    "en": {"ask_city": "Tell me the city name, I'll give you weather updates 😊", "api_fail": "Couldn't fetch live data now, but usually it's around moderate weather ⛅"},
    "ta": {"ask_city": "நகரத்தின் பெயரை கூறுங்கள், வானிலை தகவலை தருகிறேன் 😊", "api_fail": "தற்போதைய தரவை பெற முடியவில்லை, ஆனால் பொதுவாக மிதமான வானிலை இருக்கும் ⛅"},
    "hi": {"ask_city": "शहर का नाम बताएं, मैं आपको मौसम की जानकारी दूँगा 😊", "api_fail": "अभी लाइव डेटा नहीं मिल सका, लेकिन आमतौर पर मौसम सुहावना रहता है ⛅"},
    # defaults for others
}

# In-memory storage for simple session tracking (in a real app, use Redis/DB keyed by session ID)
session_memory = {
    "last_city": None,
    "last_intent": "weather"
}

KNOWN_CITIES = {
    "chennai", "delhi", "mumbai", "paris", "london", "los angeles", 
    "germany", "ooty", "bangalore", "hyderabad", "chicago", "new york", "tokyo"
}

IGNORE_WORDS = {
    # Pronouns & common verbs
    "i", "me", "my", "you", "your", "he", "him", "his", "she", "her", "it", "its", "we", "us", "they", "them",
    "is", "am", "are", "was", "were", "be", "do", "does", "did", "will", "would", "can", "could", "should", "shall",
    # Prepositions & Articles
    "in", "at", "on", "to", "for", "from", "with", "by", "about", "a", "an", "the", "of", "there", "here",
    # Conjunctions & Question words
    "and", "but", "or", "nor", "so", "if", "how", "what", "where", "when", "why", "who", "which",
    # Weather/Query words
    "weather", "temperature", "climate", "condition", "hot", "cold", "warm", "cool", "rain", "rainy", 
    "raining", "storm", "snow", "cloudy", "sunny", "clear", "wind", "humidity", "fall", "chances", "expected",
    # Follow-up/Action words
    "any", "not", "no", "yes", "today", "now", "out", "go", "going", "visit", "plan", "tell", "give", "guess",
    "suggestion", "suggestions", "advice", "travel", "want", "la", "epdi", "iruku"
}

def extract_city(text: str) -> str:
    """Intelligent NLP Extraction that allows unknown cities but perfectly ignores follow-ups."""
    text_lower = text.lower().strip().replace('?', '').replace('.', '')
    
    # 1. Filter out all conversational noise
    words = text_lower.split()
    non_stop_words = [w for w in words if w not in IGNORE_WORDS]
    
    # If the user only typed follow-up words (e.g. "rainy or not", "can i go out")
    # There is no city mentioned -> Return None immediately to trigger last_city memory
    if not non_stop_words:
        return None
        
    # 2. Extract using standard location prepositions
    patterns = [
        r"(?:in|at|to|visit|go to|weather in)\s+([a-z]+(?:\s+[a-z]+)*)"
    ]
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            # We take maximum 2 words after the preposition
            extracted_words = match.group(1).split()[:2]
            valid_words = [w for w in extracted_words if w not in IGNORE_WORDS]
            if valid_words:
                return " ".join(valid_words).title()
                
    # 3. Fallback: If no preposition, assume the remaining non-stop words (up to 2) are the city
    # Example: "Dubai weather" -> non_stop_words = ["dubai"] -> returns "Dubai"
    return " ".join(non_stop_words[:2]).title()

def detect_intent(text: str) -> str:
    """Intelligent Intent Detection."""
    text = text.lower()
    
    if any(word in text for word in ["suggestion", "suggestions", "advice", "can i go out", "go out"]):
        return "suggestion"
        
    if any(word in text for word in ["rain", "rainy", "raining", "storm", "fall"]):
        return "rain"
        
    if any(word in text for word in ["jacket", "umbrella", "wear", "venuma", "clothes", "clothing"]):
        return "clothing"
    
    if any(word in text for word in ["go", "visit", "plan", "safe", "trip", "travel"]):
        return "travel"
        
    if any(word in text for word in ["hot", "cold", "warm", "cool", "colder", "hotter"]):
        return "condition_check"
        
    # Default to general weather
    return "weather"

LANGUAGE_TEMPLATES = {
    "en": {
        "weather": "The weather in {city} is {condition} with {temp}°C. {rain} {suggestion}",
        "rain_intent": "{rain} {suggestion}",
        "suggestion_intent": "{suggestion}",
        "rain_yes": "Rain is expected 🌧️.",
        "rain_no": "No rain expected ☀️.",
        "carry_umbrella": "Carry umbrella ☔.",
        "wear_jacket": "It's cold ❄️. Wear a jacket 🧥.",
        "good_to_go": "Weather is pleasant ⛅. Good to go 👍.",
        "stay_hydrated": "It's hot 🔥. Stay hydrated 💧."
    },
    "ta": {
        "weather": "{city} இப்போது {condition} உள்ளது, வெப்பநிலை {temp}°C. {rain} {suggestion}",
        "rain_intent": "{rain} {suggestion}",
        "suggestion_intent": "{suggestion}",
        "rain_yes": "மழை வரும் வாய்ப்பு உள்ளது 🌧️.",
        "rain_no": "மழை வாய்ப்பு இல்லை ☀️.",
        "carry_umbrella": "குடை எடுத்துச் செல்லுங்கள் ☔.",
        "wear_jacket": "குளிராக உள்ளது ❄️. ஜாக்கெட் அணியுங்கள் 🧥.",
        "good_to_go": "போக நல்ல நேரம் ⛅ 👍.",
        "stay_hydrated": "அதிக வெப்பம் 🔥. தண்ணீர் குடிக்கவும் 💧."
    },
    "hi": {
        "weather": "{city} में आज {condition} है, तापमान {temp}°C है। {rain} {suggestion}",
        "rain_intent": "{rain} {suggestion}",
        "suggestion_intent": "{suggestion}",
        "rain_yes": "बारिश की संभावना है 🌧️।",
        "rain_no": "बारिश की संभावना नहीं है ☀️।",
        "carry_umbrella": "छाता साथ रखें ☔।",
        "wear_jacket": "ठंड है ❄️। जैकेट पहनें 🧥।",
        "good_to_go": "मौसम सुहावना है ⛅। जाने के लिए सही समय है 👍।",
        "stay_hydrated": "गर्मी है 🔥। खुद को हाइड्रेटेड रखें 💧।"
    },
    "ml": {
        "weather": "{city} ൽ ഇന്നു {condition} ആണ്, താപനില {temp}°C ആണ്. {rain} {suggestion}",
        "rain_intent": "{rain} {suggestion}",
        "suggestion_intent": "{suggestion}",
        "rain_yes": "മഴയ്ക്ക് സാധ്യതയുണ്ട് 🌧️.",
        "rain_no": "മഴ പ്രതീക്ഷിക്കുന്നില്ല ☀️.",
        "carry_umbrella": "കുട കരുതുക ☔.",
        "wear_jacket": "തണുപ്പാണ് ❄️. ജാക്കറ്റ് ധരിക്കുക 🧥.",
        "good_to_go": "നല്ല കാലാവസ്ഥയാണ് ⛅. യാത്രയ്ക്ക് അനുയോജ്യം 👍.",
        "stay_hydrated": "ചൂടാണ് 🔥. ധാരാളം വെള്ളം കുടിക്കുക 💧."
    }
}

def get_human_response(intent: str, condition: str, temp: float, city: str, lang: str = "en") -> str:
    """Generates human-like, conversational responses based on weather data universally for all languages."""
    temp_round = round(temp)
    condition_lower = condition.lower()
    
    # 1. CORE LOGIC (Identical for ALL languages)
    is_rain = "rain" in condition_lower or "drizzle" in condition_lower or "storm" in condition_lower
    
    rain_status_key = "rain_yes" if is_rain else "rain_no"
    
    if is_rain:
        suggestion_key = "carry_umbrella"
    elif temp_round < 15:
        suggestion_key = "wear_jacket"
    elif temp_round > 30:
        suggestion_key = "stay_hydrated"
    else:
        suggestion_key = "good_to_go"
        
    # 2. MATCH TRANSLATION
    # Fallback entirely to English if the requested language is missing from templates
    templates = LANGUAGE_TEMPLATES.get(lang, LANGUAGE_TEMPLATES["en"])
    
    rain_text = templates.get(rain_status_key, LANGUAGE_TEMPLATES["en"][rain_status_key])
    suggestion_text = templates.get(suggestion_key, LANGUAGE_TEMPLATES["en"][suggestion_key])
    
    # 3. INTENT FORMATTING
    if intent == "rain":
        return templates.get("rain_intent", LANGUAGE_TEMPLATES["en"]["rain_intent"]).format(rain=rain_text, suggestion=suggestion_text).strip()
    elif intent in ["suggestion", "clothing"]:
        return templates.get("suggestion_intent", LANGUAGE_TEMPLATES["en"]["suggestion_intent"]).format(suggestion=suggestion_text).strip()
    else:
        # Standard intents: weather, travel, condition_check
        return templates.get("weather", LANGUAGE_TEMPLATES["en"]["weather"]).format(
            city=city, condition=condition_lower, temp=temp_round, 
            rain=rain_text, suggestion=suggestion_text
        ).strip()

async def get_chat_response(message: str, city: str = None, weather_data: dict = None, language: str = "en"):
    """
    SMART WEATHER ASSISTANT CORE
    - Intent Detection
    - City Extraction & Fallback
    - Dynamic live data fetch for new cities
    - Human-like NLP responses
    """
    global session_memory
    
    fallback_dict = FALLBACKS.get(language, FALLBACKS["en"])
    
    try:
        # 1. Intent Detection
        intent = detect_intent(message)
        session_memory["last_intent"] = intent

        # 2. City Extraction & Memory
        extracted_city = extract_city(message)
        
        # Decide which city string to use
        if extracted_city:
            target_city = extracted_city
        elif session_memory["last_city"]:
            target_city = session_memory["last_city"]
        elif city: # The UI city passed from frontend
            target_city = city
        else:
            return fallback_dict["ask_city"]

        # Update memory
        session_memory["last_city"] = target_city

        # 3. Data Retrieval
        current_data = None
        
        # Scenario A: User asks about the same city currently in UI, and we have the data
        if weather_data and target_city.lower() == weather_data.get("city", "").lower():
            current_data = weather_data
            
        # Scenario B: User asks about a different city (or we don't have data)
        # MUST fetch real data from API as per instructions!
        else:
            try:
                # We reuse the weather_service backend function to get live data
                current_data = await fetch_current_weather(target_city)
                # Overwrite target city with the proper API name
                target_city = current_data.get("city", target_city)
                session_memory["last_city"] = target_city
            except Exception as e:
                logger.warning(f"Could not fetch live data for {target_city}: {e}")
                # Try to use whatever UI data we have if API fails, else return error
                if weather_data and city:
                   current_data = weather_data
                   target_city = city
                else:
                    return fallback_dict["api_fail"]

        # 4. Extract Final Vars
        temp = current_data.get("temperature")
        condition = current_data.get("condition", "clear")
        
        if temp is None:
            return fallback_dict["api_fail"]

        # 5. Generate Human-like Response
        return get_human_response(intent, condition, float(temp), target_city, language)

    except Exception as e:
        logger.error(f"Chatbot Error: {e}", exc_info=True)
        return fallback_dict.get("api_fail", "Sorry, error processing request. 🌦️")

async def get_weather_insight(data: dict):
    city = data.get("city", "")
    temp = data.get("temperature", 0)
    return f"AI Insight: {city} is seeing stable patterns at {temp}°C."