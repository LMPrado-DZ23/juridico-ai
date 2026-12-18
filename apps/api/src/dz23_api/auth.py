from __future__ import annotations

from dataclasses import dataclass
from typing import Annotated
from uuid import uuid4

import jwt
from fastapi import Depends, Request, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer, SecurityScopes

from .config import Settings, get_settings
from .errors import problem_response


@dataclass(frozen=True, slots=True)
class Principal:
    """Identidade confiável resultante da validação do token."""

    subject: str
    tenant_id: str | None
    scopes: frozenset[str]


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

    subject = claims.get("sub")
    tenant_id = claims.get("tenant_id")
    raw_scopes = claims.get("scope", "")
    scopes = raw_scopes.split() if isinstance(raw_scopes, str) else raw_scopes
    if not isinstance(subject, str) or not subject:
        raise _AuthFailure("Token sem identidade válida")
    if tenant_id is not None and (not isinstance(tenant_id, str) or not tenant_id):
        raise _AuthFailure("Token com empresa inválida")
    if not isinstance(scopes, list) or not all(isinstance(scope, str) for scope in scopes):
        raise _AuthFailure("Token com escopos inválidos")
    return Principal(subject=subject, tenant_id=tenant_id, scopes=frozenset(scopes))


class _AuthFailure(Exception):
    pass


async def get_principal(
    request: Request,
    security_scopes: SecurityScopes,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Principal:
    try:
        principal = _decode_principal(request, credentials, settings)
    except _AuthFailure as exc:
        response = _unauthorized(request, str(exc))
        raise _PrincipalHTTPError(response) from exc
    missing = set(security_scopes.scopes) - principal.scopes
    if missing:
        response = problem_response(
            request,
            status=403,
            code="insufficient_scope",
            title="Escopo insuficiente",
            detail="A identidade autenticada não possui o escopo necessário.",
        )
        raise _PrincipalHTTPError(response)
    return principal


class _PrincipalHTTPError(Exception):
    def __init__(self, response):
        self.response = response


def principal_exception_handler(request: Request, exc: _PrincipalHTTPError):
    return exc.response


CurrentPrincipal = Annotated[Principal, Security(get_principal)]


def new_request_id() -> str:
    return str(uuid4())
