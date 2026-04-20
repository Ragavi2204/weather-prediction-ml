# app/main.py

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
import logging

# ✅ Import routes correctly
from app.routes import weather, chatbot, alerts, ml

# -------------------------------
# ✅ LOGGING CONFIG
# -------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
logger = logging.getLogger(__name__)

# -------------------------------
# ✅ FASTAPI INIT
# -------------------------------
app = FastAPI(
    title="WeatherAI Backend",
    version="1.0.0"
)

# -------------------------------
# ✅ CORS (IMPORTANT FOR FRONTEND)
# -------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # change in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------
# ✅ API HIT LOGGER MIDDLEWARE
# -------------------------------
@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"🚀 API HIT: {request.method} {request.url.path}")
    response = await call_next(request)
    return response

# -------------------------------
# ✅ GLOBAL EXCEPTION HANDLER
# -------------------------------
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"[GLOBAL ERROR] {request.url} → {exc}", exc_info=True)

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "Internal Server Error",
            "error": str(exc)
        }
    )

# -------------------------------
# ✅ HTTP EXCEPTION HANDLER
# -------------------------------
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    logger.warning(f"[HTTP ERROR] {request.url} → {exc.detail}")

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.detail
        }
    )

# -------------------------------
# ✅ VALIDATION ERROR HANDLER
# -------------------------------
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.error(f"[VALIDATION ERROR] {request.url} → {exc}", exc_info=True)

    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "message": "Validation Error",
            "details": exc.errors()
        }
    )

# -------------------------------
# ✅ ROUTES REGISTER
# -------------------------------
app.include_router(weather.router, prefix="/api/weather", tags=["Weather"])
app.include_router(alerts.router, prefix="/api/weather/alerts", tags=["Alerts"])
app.include_router(chatbot.router, prefix="/api/chat", tags=["Chatbot"])
app.include_router(ml.router, prefix="/api/ml", tags=["Machine Learning"])

# -------------------------------
# ✅ HEALTH CHECK
# -------------------------------
@app.get("/health")
async def health_check():
    logger.info("Health check OK")

    return {
        "success": True,
        "message": "Backend is running 🚀",
        "data": "healthy"
    }