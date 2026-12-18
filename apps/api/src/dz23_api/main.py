from __future__ import annotations

from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError

from .auth import _PrincipalHTTPError, principal_exception_handler
from .config import get_settings
from .errors import problem_response
from .mcp import router as mcp_router


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.api_name, version=settings.api_version)
    app.add_exception_handler(_PrincipalHTTPError, principal_exception_handler)

    @app.middleware("http")
    async def request_context(request: Request, call_next):
        request.state.request_id = request.headers.get("X-Request-ID", str(uuid4()))
        response = await call_next(request)
        response.headers["X-Request-ID"] = request.state.request_id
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

    @app.get("/health", tags=["operacional"])
    async def health() -> dict[str, str]:
        return {"status": "ok", "service": "api"}

    app.include_router(mcp_router)
    return app


app = create_app()
