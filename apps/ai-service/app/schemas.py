from pydantic import BaseModel
from typing import Optional, List


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant" | "system"
    content: str


class ChatRequest(BaseModel):
    ticket_id: str
    message: str
    history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    response: str
    confidence: float
    intent: str
    sentiment: str
    should_escalate: bool


class ClassifyRequest(BaseModel):
    subject: str
    description: str


class ClassifyResponse(BaseModel):
    priority: str  # LOW | MEDIUM | HIGH | CRITICAL
    confidence: float
    tags: List[str]
