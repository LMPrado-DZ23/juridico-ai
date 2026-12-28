from __future__ import annotations

from typing import Annotated
from uuid import uuid4

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import HTTPException, RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from .audit import router as audit_router
from .auth import _PrincipalHTTPError, principal_exception_handler
from .cases import router as cases_router
from .config import get_settings
from .database import DatabaseUnavailable
from .errors import ProblemHTTPError, problem_exception_handler, problem_response
from .inventory import router as inventory_router
from .mcp import router as mcp_router
from .portal import router as portal_router
from .tenant_context import TenantContext, get_tenant_context
from .uploads import router as uploads_router


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.api_name, version=settings.api_version)
    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=True,
            allow_methods=["DELETE", "GET", "POST", "PUT", "PATCH", "OPTIONS"],
            allow_headers=[
                "Accept",
                "Authorization",
                "Content-Type",
                "Idempotency-Key",
                "X-Request-ID",
            ],
        )
    app.add_exception_handler(_PrincipalHTTPError, principal_exception_handler)
    app.add_exception_handler(ProblemHTTPError, problem_exception_handler)

    async def database_error(request: Request, exc: DatabaseUnavailable):
        return problem_response(
            request,
            status=503,
            code="database_unavailable",
            title="Serviço temporariamente indisponível",
            detail="A dependência de dados não está disponível.",
        )

    app.add_exception_handler(DatabaseUnavailable, database_error)

    @app.middleware("http")
    async def request_context(request: Request, call_next):
        request.state.request_id = request.headers.get("X-Request-ID", str(uuid4()))
        response = await call_next(request)
        response.headers["X-Request-ID"] = request.state.request_id
        if request.headers.get("Authorization", "").startswith("Bearer "):
            response.headers["Cache-Control"] = "private, no-store"
            response.headers["Vary"] = "Authorization, Cookie"
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        fields = [
            {"name": ".".join(str(item) for item in error["loc"]), "reason": error["type"]}
            for error in exc.errors()
        ]
        return problem_response(
            request,
            status=400,
            code="malformed_request",
            title="Requisição inválida",
            detail="O corpo ou os parâmetros da requisição não são válidos.",
            fields=fields,
        )

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException):
        code = {
            404: "resource_not_found",
            422: "business_rule_violation",
        }.get(exc.status_code, "request_rejected")
        detail = exc.detail if isinstance(exc.detail, str) else "A requisição foi rejeitada."
        return problem_response(
            request,
            status=exc.status_code,
            code=code,
            title="Recurso não encontrado" if exc.status_code == 404 else "Requisição rejeitada",
            detail=detail,
        )

    @app.get("/health", tags=["operacional"])
    async def health() -> dict[str, str]:
        return {"status": "ok", "service": "api"}

    @app.get("/api/v1/auth/session", tags=["identidade"])
    async def auth_session(context: Annotated[TenantContext, Depends(get_tenant_context)]):
        return {
            "subject": context.subject,
            "tenant_id": str(context.tenant_id),
            "role": context.role,
            "scopes": sorted(context.scopes),
        }

    app.include_router(mcp_router)
    app.include_router(audit_router)
    app.include_router(cases_router)
    app.include_router(inventory_router)
    app.include_router(portal_router)
    app.include_router(uploads_router)
    return app


app = create_app()
