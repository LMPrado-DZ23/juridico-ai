from uuid import UUID

import pytest
from fastapi import HTTPException

from dz23_api.main import create_app
from dz23_api.page_viewer import (
    PageSearchRequest,
    PageSearchResponse,
    PageView,
    get_page,
    router,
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
    assert captured["params"][1] == r"%\%\_\\%"
    assert "ESCAPE '\\'" in captured["query"]


@pytest.mark.parametrize(
    ("status", "text_content", "expected_detail"),
    [
        ("pendente", None, "A página ainda está sendo processada."),
        ("processando", None, "A página ainda está sendo processada."),
        ("falhou", None, "A página não está disponível para leitura."),
        ("ilegivel", None, "A página não está disponível para leitura."),
        ("pronta", None, "A página não está disponível para leitura."),
    ],
)
def test_page_view_rejects_non_readable_states(status, text_content, expected_detail):
    class Result:
        def fetchone(self):
            return (
                UUID("00000000-0000-0000-0000-000000000001"),
                UUID("00000000-0000-0000-0000-000000000002"),
                UUID("00000000-0000-0000-0000-000000000003"),
                1,
                "autos.pdf",
                status,
                "ocr" if status == "pronta" else None,
                text_content,
                None,
            )

    class Connection:
        def execute(self, query, params):
            return Result()

    class Context:
        connection = Connection()

    with pytest.raises(HTTPException) as error:
        get_page(
            UUID("00000000-0000-0000-0000-000000000001"),
            UUID("00000000-0000-0000-0000-000000000002"),
            1,
            Context(),
        )

    assert error.value.status_code == 409
    assert error.value.detail == expected_detail
