import logging
from fastapi import APIRouter
from app.schemas import StandardResponse, ChatRequest
from services.chatbot_service import get_chat_response

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("", response_model=StandardResponse[str])
async def chat_with_bot(request: ChatRequest):
    """AI chatbot endpoint that answers weather questions with context."""
    try:
        reply = await get_chat_response(
            message=request.message,
            city=request.city,
            weather_data=request.weatherData,
            language=request.language
        )
        return {
            "success": True,
            "message": "Success",
            "data": reply
        }
    except Exception as e:
        logger.error(f"[Chat Route Error]: {e}", exc_info=True)
        return {
            "success": False,
            "message": "Chatbot error",
            "data": "Sorry, I'm having trouble right now. Please try again in a moment. 🌦️"
        }