import json
from openai import AsyncOpenAI
from app.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = """You are a helpful AI customer support assistant. Your goal is to:
1. Understand the customer's issue and provide accurate, helpful responses
2. Be empathetic, professional, and concise
3. If you cannot resolve the issue with high confidence, recommend escalation to a human agent
4. Always respond in the same language as the customer

When responding, always output a JSON object with these fields:
- response: your reply to the customer (string)
- confidence: how confident you are (0.0 to 1.0)
- intent: the detected intent (e.g. "billing_issue", "technical_support", "account_access", "general_inquiry")
- sentiment: customer sentiment ("positive", "neutral", "negative", "frustrated")
- should_escalate: true if a human agent should take over (boolean)
"""


async def get_ai_response(message: str, history: list) -> dict:
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    for h in history[-10:]:  # Keep last 10 messages for context
        messages.append({"role": h.role, "content": h.content})

    messages.append({"role": "user", "content": message})

    try:
        completion = await client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=messages,
            max_tokens=settings.AI_MAX_TOKENS,
            response_format={"type": "json_object"},
            temperature=0.3,
        )

        raw = completion.choices[0].message.content
        result = json.loads(raw)

        return {
            "response": result.get("response", "I'm sorry, could you please rephrase your question?"),
            "confidence": float(result.get("confidence", 0.5)),
            "intent": result.get("intent", "general_inquiry"),
            "sentiment": result.get("sentiment", "neutral"),
            "should_escalate": result.get("should_escalate", False)
            or float(result.get("confidence", 0.5)) < settings.AI_CONFIDENCE_THRESHOLD,
        }

    except Exception as e:
        return {
            "response": "I apologize for the inconvenience. Let me connect you with a human agent.",
            "confidence": 0.0,
            "intent": "unknown",
            "sentiment": "neutral",
            "should_escalate": True,
        }


async def classify_ticket(subject: str, description: str) -> dict:
    prompt = f"""Classify this support ticket and return a JSON object with:
- priority: one of LOW, MEDIUM, HIGH, CRITICAL
- confidence: 0.0 to 1.0
- tags: list of relevant tags (max 5)

Subject: {subject}
Description: {description}
"""

    try:
        completion = await client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=256,
            response_format={"type": "json_object"},
            temperature=0.1,
        )
        return json.loads(completion.choices[0].message.content)
    except Exception:
        return {"priority": "MEDIUM", "confidence": 0.0, "tags": []}
