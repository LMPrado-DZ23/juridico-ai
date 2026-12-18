from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuração mínima da API; não há segredo padrão."""

    model_config = SettingsConfigDict(env_prefix="DZ23_", extra="ignore")

    api_name: str = "DZ23 Jurídico AI API"
    api_version: str = "0.1.0"
    jwt_secret: str = Field(min_length=32)
    jwt_issuer: str = Field(min_length=1)
    jwt_audience: str = Field(min_length=1)
    jwt_algorithm: str = "HS256"
    database_url: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
