from fastapi import APIRouter
from app.schemas import ClassifyRequest, ClassifyResponse
from app.services.ai_service import classify_ticket

router = APIRouter()


@router.post("/classify", response_model=ClassifyResponse)
async def classify(request: ClassifyRequest):
    result = await classify_ticket(request.subject, request.description)
    return ClassifyResponse(**result)
