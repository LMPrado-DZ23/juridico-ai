from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated
from uuid import uuid4

import jwt
from fastapi import Depends, Request, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer, SecurityScopes
from starlette.concurrency import run_in_threadpool

from .config import Settings, get_settings
from .errors import problem_response


@dataclass(frozen=True, slots=True)
class Principal:
    """Identidade confiável resultante da validação do token."""

    subject: str
    tenant_id: str | None
    scopes: frozenset[str] | None


bearer_scheme = HTTPBearer(auto_error=False)


def _unauthorized(request: Request, detail: str):
    return problem_response(
        request,
        status=401,
        code="authentication_required",
        title="Autenticação necessária",
        detail=detail,
    )


def _decode_principal(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None,
    settings: Settings,
) -> Principal:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise _AuthFailure("Credencial bearer ausente")
    try:
        if settings.auth_mode == "oidc":
            claims = _decode_oidc_claims(credentials.credentials, settings)
        else:
            claims = jwt.decode(
                credentials.credentials,
                settings.jwt_secret,
                algorithms=[settings.jwt_algorithm],
                issuer=settings.jwt_issuer,
                audience=settings.jwt_audience,
                options={"require": ["sub", "iss", "aud", "exp"]},
            )
    except jwt.PyJWTError as exc:
        raise _AuthFailure("Token inválido ou expirado") from exc
    except (TimeoutError, OSError, ValueError) as exc:
        raise _AuthFailure("Não foi possível validar a chave do provedor de identidade") from exc

    subject = claims.get("sub")
    tenant_id = claims.get("tenant_id")
    raw_scopes = claims.get("scope")
    scopes = (
        None
        if raw_scopes is None
        else raw_scopes.split()
        if isinstance(raw_scopes, str)
        else raw_scopes
    )
    if not isinstance(subject, str) or not subject:
        raise _AuthFailure("Token sem identidade válida")
    if tenant_id is not None and (not isinstance(tenant_id, str) or not tenant_id):
        raise _AuthFailure("Token com empresa inválida")
    if scopes is not None and (
        not isinstance(scopes, list) or not all(isinstance(scope, str) for scope in scopes)
    ):
        raise _AuthFailure("Token com escopos inválidos")
    return Principal(
        subject=subject, tenant_id=tenant_id, scopes=None if scopes is None else frozenset(scopes)
    )


@lru_cache(maxsize=8)
def _jwks_client(url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(url, cache_jwk_set=True, lifespan=300, timeout=5)


def _decode_oidc_claims(token: str, settings: Settings) -> dict[str, object]:
    """Valida um JWT OIDC usando JWKS, issuer, audience e algoritmo allowlist."""

    if settings.jwt_jwks_url is None:
        raise ValueError("JWKS ausente para o modo OIDC")
    jwks_client = _jwks_client(str(settings.jwt_jwks_url))
    signing_key = jwks_client.get_signing_key_from_jwt(token)
    claims = jwt.decode(
        token,
        signing_key.key,
        algorithms=[settings.oidc_algorithm],
        issuer=settings.jwt_issuer,
        audience=settings.jwt_audience,
        options={"require": ["sub", "iss", "aud", "exp"]},
    )
    if not isinstance(claims, dict):
        raise jwt.InvalidTokenError("Claims inválidos")
    return claims


class _AuthFailure(Exception):
    pass


async def get_principal(
    request: Request,
    security_scopes: SecurityScopes,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Principal:
    try:
        principal = await run_in_threadpool(_decode_principal, request, credentials, settings)
    except _AuthFailure as exc:
        response = _unauthorized(request, "A credencial não pôde ser validada.")
        raise _PrincipalHTTPError(response) from exc
    # A autorização de domínio é decidida pelo papel e membership server-side
    # em `get_tenant_context`; não se concede acesso por um claim de escopo.
    # Claims presentes podem apenas restringir a sessão nessa camada.
    _ = security_scopes
    return principal


class _PrincipalHTTPError(Exception):
    def __init__(self, response):
        self.response = response


def principal_exception_handler(request: Request, exc: _PrincipalHTTPError):
    return exc.response


CurrentPrincipal = Annotated[Principal, Security(get_principal)]


def new_request_id() -> str:
    return str(uuid4())
