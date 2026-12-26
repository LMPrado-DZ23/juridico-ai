import ipaddress
import re
import tempfile
from functools import lru_cache
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from pydantic import AnyHttpUrl, Field, SecretStr, model_validator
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
    supabase_passkeys_enabled: bool = False
    passkey_rp_id: str = ""
    passkey_origins: str = ""
    passkey_step_up_max_age_seconds: int = Field(default=300, ge=30, le=900)
    recovery_codes_enabled: bool = False
    recovery_codes_pepper: SecretStr | None = Field(default=None, min_length=32, repr=False)
    upload_storage_root: str = ""
    upload_storage_backend: Literal["local", "s3"] = "local"
    upload_s3_bucket: str = ""
    upload_s3_region: str = "us-east-1"
    upload_s3_endpoint_url: str | None = None
    upload_s3_access_key_id: str | None = None
    upload_s3_secret_access_key: str | None = Field(default=None, repr=False)
    upload_s3_presign_ttl_seconds: int = Field(default=900, ge=60, le=3600)
    upload_session_ttl_seconds: int = Field(default=3600, ge=60, le=86_400)
    upload_max_part_bytes: int = Field(default=8 * 1024 * 1024, ge=1024, le=64 * 1024 * 1024)
    upload_max_file_bytes: int = Field(
        default=2 * 1024 * 1024 * 1024, ge=1, le=2 * 1024 * 1024 * 1024
    )
    upload_tenant_max_bytes: int = Field(default=20 * 1024 * 1024 * 1024, ge=1)
    upload_tenant_max_files: int = Field(default=500, ge=1)
    upload_zip_max_compressed_bytes: int = Field(
        default=2 * 1024 * 1024 * 1024, ge=1, le=2 * 1024 * 1024 * 1024
    )
    upload_zip_max_uncompressed_bytes: int = Field(default=20 * 1024 * 1024 * 1024, ge=1)
    upload_zip_max_entries: int = Field(default=5_000, ge=1)
    upload_zip_max_depth: int = Field(default=2, ge=1, le=32)
    upload_zip_max_entry_compression_ratio: float = Field(default=100.0, gt=0)
    ocr_tesseract_binary: str | None = None
    ocr_timeout_seconds: int = Field(default=120, ge=1, le=600)
    ocr_max_output_bytes: int = Field(default=10 * 1024 * 1024, ge=1024)
    ocr_min_confidence: float = Field(default=0.70, ge=0, le=1)
    pdf_render_dpi: int = Field(default=200, ge=72, le=600)
    pdf_render_max_pixels: int = Field(default=25_000_000, ge=1_000_000)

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
        if self.upload_storage_backend == "s3" and not self.upload_s3_bucket.strip():
            raise ValueError("DZ23_UPLOAD_S3_BUCKET é obrigatório quando o storage é s3")
        if self.supabase_passkeys_enabled:
            if self.auth_mode != "oidc" or self.oidc_algorithm not in {"RS256", "ES256"}:
                raise ValueError("Passkeys exigem OIDC com assinatura RS256 ou ES256")
            _validate_passkey_relying_party(self.passkey_rp_id, self.passkey_origins)
        elif self.passkey_rp_id or self.passkey_origins:
            raise ValueError("Configuração de passkeys exige habilitação explícita")
        if self.recovery_codes_enabled and (
            not self.supabase_passkeys_enabled or self.recovery_codes_pepper is None
        ):
            raise ValueError("Recuperação exige Supabase configurado e pepper servidor")
        return self

    @property
    def cors_origins(self) -> list[str]:
        """Allowlist explícita para o navegador; vazia mantém CORS fechado."""

        return [origin.strip() for origin in self.cors_allowed_origins.split(",") if origin.strip()]

    @property
    def upload_root(self) -> Path:
        """Raiz do adaptador local; S3/MinIO será um adaptador posterior."""

        return (
            Path(self.upload_storage_root)
            if self.upload_storage_root
            else Path(tempfile.gettempdir()) / "dz23-juridico-ai-uploads"
        )


def _validate_passkey_relying_party(rp_id: str, origins: str) -> None:
    """Valida a configuração local; o Supabase continua responsável pela cerimônia."""
    label = r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
    dns_name = bool(re.fullmatch(rf"{label}(?:\.{label})*", rp_id))
    if rp_id != "::1" and (not dns_name or ("." not in rp_id and rp_id != "localhost")):
        raise ValueError("RP ID deve ser um domínio DNS sem esquema, porta ou caminho")
    try:
        address = ipaddress.ip_address(rp_id)
    except ValueError:
        address = None
    if address is not None and not address.is_loopback:
        raise ValueError("RP ID por endereço IP só é permitido em loopback")
    values = [value.strip() for value in origins.split(",")]
    if not 1 <= len(values) <= 10 or any(not value for value in values):
        raise ValueError("Informe de uma a dez origens de passkeys")
    if len(set(values)) != len(values):
        raise ValueError("Origens de passkeys duplicadas")
    for value in values:
        if any(character.isspace() for character in value) or "\\" in value:
            raise ValueError("Origem de passkeys inválida")
        try:
            origin = urlsplit(value)
            host = origin.hostname
            _ = origin.port
        except ValueError as exc:
            raise ValueError("Origem de passkeys inválida") from exc
        if (
            not host
            or origin.username is not None
            or origin.password is not None
            or origin.path not in {"", "/"}
            or origin.query
            or origin.fragment
            or not (host == rp_id or host.endswith("." + rp_id))
        ):
            raise ValueError("Origem deve pertencer ao RP ID e não conter credenciais ou caminho")
        loopback = host in {"localhost", "127.0.0.1", "::1"}
        if origin.scheme != "https" and not (origin.scheme == "http" and loopback):
            raise ValueError("Origem exige HTTPS, exceto em loopback")


@lru_cache
def get_settings() -> Settings:
    return Settings()
