from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    AI_CONFIDENCE_THRESHOLD: float = 0.75
    AI_MAX_TOKENS: int = 1024
    REDIS_URL: str = "redis://localhost:6379"
    DATABASE_URL: str = ""
    AI_SERVICE_PORT: int = 8000

    class Config:
        env_file = "../../.env"


settings = Settings()
