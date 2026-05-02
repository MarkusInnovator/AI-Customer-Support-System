from fastapi import APIRouter
from app.schemas import ChatRequest, ChatResponse
from app.services.ai_service import get_ai_response

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    result = await get_ai_response(request.message, request.history)
    return ChatResponse(**result)
