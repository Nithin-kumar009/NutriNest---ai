# config.py — application settings from environment variables
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # App
    app_name: str = "NUTRINEST AI"
    debug: bool = True
    api_prefix: str = "/api"

    # CORS
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    # Supabase
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_key: str = ""

    # USDA FoodData Central
    usda_api_key: str = ""
    usda_base_url: str = "https://api.nal.usda.gov/fdc/v1"

    # AI Provider (configurable)
    ai_provider: str = "mock"  # mock, openai, anthropic
    ai_api_key: str = ""
    ai_model: str = "gpt-4o-mini"

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()