from functools import lru_cache
from typing import Literal

from pydantic import AnyHttpUrl, Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuração mínima da API; não há segredo padrão."""

    model_config = SettingsConfigDict(env_prefix="DZ23_", extra="ignore")

    api_name: str = "DZ23 Jurídico AI API"
    api_version: str = "0.1.0"
    jwt_secret: str | None = Field(default=None, min_length=32)
    jwt_issuer: str = Field(min_length=1)
    jwt_audience: str = Field(min_length=1)
    jwt_algorithm: Literal["HS256", "HS384", "HS512"] = "HS256"
    auth_mode: Literal["hmac", "oidc"]
    jwt_jwks_url: AnyHttpUrl | None = None
    oidc_algorithm: Literal["RS256", "RS384", "RS512", "ES256", "ES384", "ES512"] = "RS256"
    database_url: str | None = None
    cors_allowed_origins: str = ""

    @model_validator(mode="after")
    def validate_auth_mode(self) -> "Settings":
        if self.auth_mode == "hmac" and self.jwt_secret is None:
            raise ValueError("DZ23_JWT_SECRET é obrigatório quando DZ23_AUTH_MODE=hmac")
        if self.auth_mode == "oidc" and self.jwt_jwks_url is None:
            raise ValueError("DZ23_JWT_JWKS_URL é obrigatório quando DZ23_AUTH_MODE=oidc")
        if self.auth_mode == "oidc" and (
            not self.jwt_issuer.startswith("https://")
            or self.jwt_jwks_url is None
            or self.jwt_jwks_url.scheme != "https"
        ):
            raise ValueError("OIDC exige issuer e JWKS em HTTPS")
        if (
            self.auth_mode == "oidc"
            and self.jwt_jwks_url is not None
            and (self.jwt_jwks_url.username is not None or self.jwt_jwks_url.password is not None)
        ):
            raise ValueError("A URL JWKS não pode conter credenciais")
        return self

    @property
    def cors_origins(self) -> list[str]:
        """Allowlist explícita para o navegador; vazia mantém CORS fechado."""

        return [origin.strip() for origin in self.cors_allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
