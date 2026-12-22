from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

REDIRECT_STATUSES = (301, 302, 303, 307, 308)


class Settings(BaseSettings):
    """Konfiguracja z env (prefiks SHORT_URL_) lub pliku .env."""

    model_config = SettingsConfigDict(env_prefix="SHORT_URL_", env_file=".env", extra="ignore")

    db_path: Path = Path("links.db")
    code_length: int = Field(default=4, ge=3, le=32)
    redirect_status: int = 307

    @field_validator("redirect_status")
    @classmethod
    def _must_redirect(cls, value: int) -> int:
        # pozostałe 3xx (np. 304) nie przekierowują przeglądarki
        if value not in REDIRECT_STATUSES:
            raise ValueError(f"dozwolone wartości: {REDIRECT_STATUSES}")
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
