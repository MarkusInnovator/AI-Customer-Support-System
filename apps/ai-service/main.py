from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routes import chat, classify, health
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"🤖 AI Service starting – model: {settings.OPENAI_MODEL}")
    yield
    print("🤖 AI Service shutting down")


app = FastAPI(
    title="AI Customer Support – AI Service",
    description="FastAPI service powering GPT-4o based customer support AI",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(chat.router, prefix="/api", tags=["Chat"])
app.include_router(classify.router, prefix="/api", tags=["Classify"])
