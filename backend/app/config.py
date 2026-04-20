import os
# Update to trigger uvicorn to reload environment variables
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file at project root
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / ".env"
if ENV_PATH.exists():
    load_dotenv(dotenv_path=ENV_PATH)
else:
    # Fallback to .env.example if .env not present
    load_dotenv(dotenv_path=BASE_DIR / ".env.example")

# Configuration variables
MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "password")
MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")
MYSQL_DB = os.getenv("MYSQL_DB", "weatherai")

OPENWEATHERMAP_API_KEY = os.getenv("OPENWEATHERMAP_API_KEY", "your_openweathermap_key")

# Optional: OpenAI API key for chatbot (or other LLM provider)
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "your_openai_key")
