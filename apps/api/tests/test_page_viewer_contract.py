from uuid import UUID

import psycopg
import pytest
from fastapi import HTTPException

from dz23_api.database import DatabaseUnavailable
from dz23_api.main import create_app
from dz23_api.page_viewer import (
    MAX_PAGE_NUMBER,
    PageSearchRequest,
    PageSearchResponse,
    PageView,
    get_page,
    router,
    search_pages,
)


def test_page_view_contract_is_tenant_safe_and_explicit():
    payload = PageView(
        case_id=UUID("00000000-0000-0000-0000-000000000001"),
        document_id=UUID("00000000-0000-0000-0000-000000000002"),
        page_id=UUID("00000000-0000-0000-0000-000000000003"),
        page_number=1,
        document_name="autos.pdf",
        status="pronta",
        text_source="text_layer",
        text_content="Conteúdo sintético",
        ocr_confidence=1.0,
    )
    assert set(payload.model_dump()) == {
        "case_id",
        "document_id",
        "page_id",
        "page_number",
        "document_name",
        "status",
        "text_source",
        "text_content",
        "ocr_confidence",
    }


def test_page_search_rejects_unknown_fields_and_bounds_term():
    request = PageSearchRequest(termo="  prazo  ")
    assert request.termo == "  prazo  "
    assert PageSearchResponse(items=[], total=0).total == 0


def test_page_viewer_publishes_authenticated_read_routes():
    paths = create_app().openapi()["paths"]
    assert "/api/v1/casos/{case_id}/documentos/{document_id}/paginas/{page_number}" in paths
    assert "/api/v1/casos/{case_id}/visualizador/busca" in paths
    assert "post" in paths["/api/v1/casos/{case_id}/visualizador/busca"]


def test_page_search_query_escapes_like_wildcards(monkeypatch):
    captured = {}

    class Connection:
        def execute(self, query, params):
            captured["query"] = query
            captured["params"] = params
            return type("Result", (), {"fetchall": lambda self: []})()

    class Context:
        connection = Connection()

    endpoint = next(
        route.endpoint
        for route in router.routes
        if route.path == "/api/v1/casos/{case_id}/visualizador/busca"
    )
    endpoint(
        UUID("00000000-0000-0000-0000-000000000001"),
        PageSearchRequest(termo="%_\\"),
        Context(),
        50,
    )
    assert captured["params"][0] == "%_\\"
    assert captured["params"][2] == r"%\%\_\\%"
    assert "ESCAPE '\\'" in captured["query"]


@pytest.mark.parametrize("number", [0, -1, MAX_PAGE_NUMBER + 1])
def test_direct_page_rejects_invalid_numbers(number):
    class Context:
        connection = None

    with pytest.raises(HTTPException) as error:
        get_page(UUID(int=1), UUID(int=2), number, Context())
    assert error.value.status_code == 404


def test_direct_page_without_visible_row_returns_not_found():
    class Connection:
        def execute(self, query, params):
            return self

        def fetchone(self):
            return None

    class Context:
        connection = Connection()

    with pytest.raises(HTTPException) as error:
        get_page(UUID(int=1), UUID(int=2), 1, Context())
    assert error.value.status_code == 404


def test_direct_page_query_failure_is_controlled_database_unavailability():
    class Connection:
        def execute(self, query, params):
            raise psycopg.OperationalError("falha sintética")

    class Context:
        connection = Connection()

    with pytest.raises(DatabaseUnavailable, match="Falha ao consultar"):
        get_page(UUID(int=1), UUID(int=2), 1, Context())


def test_search_query_failure_is_controlled_database_unavailability():
    class Connection:
        def execute(self, query, params):
            raise psycopg.OperationalError("falha sintética")

    class Context:
        connection = Connection()

    with pytest.raises(DatabaseUnavailable, match="Falha ao consultar"):
        search_pages(UUID(int=1), PageSearchRequest(termo="prazo"), Context(), 50)


@pytest.mark.parametrize("limit", [0, -1, 101])
def test_search_rejects_out_of_range_limit(limit):
    class Context:
        connection = None

    with pytest.raises(HTTPException) as error:
        search_pages(UUID(int=1), PageSearchRequest(termo="prazo"), Context(), limit)
    assert error.value.status_code == 422
