from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "MetroMind"
    app_version: str = "1.0.0"
    environment: str = "development"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.1-flash-lite"
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000"
    max_upload_size_mb: int = 5

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def data_dir(self) -> Path:
        return Path(__file__).resolve().parent / "data"


@lru_cache
def get_settings() -> Settings:
    return Settings()
