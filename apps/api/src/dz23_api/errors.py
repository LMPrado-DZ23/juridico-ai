from __future__ import annotations

from typing import Any

from fastapi import Request
from fastapi.responses import JSONResponse


def problem_response(
    request: Request,
    *,
    status: int,
    code: str,
    title: str,
    detail: str,
    fields: list[dict[str, Any]] | None = None,
) -> JSONResponse:
    request_id = getattr(request.state, "request_id", "unknown")
    body: dict[str, Any] = {
        "type": f"https://juridico-ai.dz23.dev/problems/{code}",
        "title": title,
        "status": status,
        "code": code,
        "detail": detail,
        "request_id": request_id,
    }
    if fields:
        body["fields"] = fields
    return JSONResponse(
        status_code=status,
        content=body,
        media_type="application/problem+json",
    )


class ProblemHTTPError(Exception):
    def __init__(self, response: JSONResponse):
        self.response = response


def problem_exception_handler(request: Request, exc: ProblemHTTPError):
    return exc.response
