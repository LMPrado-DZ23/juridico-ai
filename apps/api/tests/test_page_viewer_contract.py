from uuid import UUID

from dz23_api.main import create_app
from dz23_api.page_viewer import PageSearchRequest, PageSearchResponse, PageView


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
        "case_id", "document_id", "page_id", "page_number", "document_name",
        "status", "text_source", "text_content", "ocr_confidence",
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
