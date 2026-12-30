from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import MagicMock
from uuid import uuid4

import pytest

from dz23_api import page_processing as processing
from dz23_api.ocr import OcrResult
from dz23_api.pdf_render import RenderedPage


@pytest.mark.parametrize("falha_ocr", [False, True])
def test_ocr_temporario_fica_ao_lado_do_documento_e_e_removido(
    tmp_path, monkeypatch, falha_ocr
):
    tenant_id, document_id = uuid4(), uuid4()
    source_path = tmp_path / str(tenant_id) / str(document_id) / "object"
    source_path.parent.mkdir(parents=True)
    source_path.write_bytes(b"documento sintetico")
    settings = SimpleNamespace(
        upload_root=tmp_path,
        ocr_tesseract_binary="sintetico",
        ocr_timeout_seconds=10,
        ocr_max_output_bytes=1024,
        ocr_min_confidence=0.8,
        pdf_render_dpi=200,
        pdf_render_max_pixels=25_000_000,
    )
    job = processing.PageProcessingClaim(
        uuid4(), uuid4(), document_id, 1, "ocr", 1, datetime.now(UTC)
    )
    connection = MagicMock()
    connection.execute.side_effect = [
        MagicMock(fetchone=lambda: ("autos.pdf", f"{tenant_id}/{document_id}/object")),
        MagicMock(fetchone=lambda: ("local",)),
        MagicMock(),
        MagicMock(fetchone=lambda: (job.job_id,)),
    ]
    imagens = []

    def render(source, page_number, output_dir, **kwargs):
        assert source == source_path
        assert output_dir.parent == source_path.parent
        image = output_dir / "page-1.png"
        image.write_bytes(b"imagem sintetica")
        imagens.append(image)
        return RenderedPage(image, 1, 1, 200)

    def recognize(image):
        assert image.is_file()
        if falha_ocr:
            raise RuntimeError("falha sintetica")
        return OcrResult("texto sintetico", 0.95, ())

    monkeypatch.setattr(processing, "_read_text_layer", lambda *args: "")
    monkeypatch.setattr(processing, "render_pdf_page", render)
    monkeypatch.setattr(
        processing, "TesseractOcrEngine", lambda *args: SimpleNamespace(recognize=recognize)
    )
    if falha_ocr:
        with pytest.raises(RuntimeError, match="falha sintetica"):
            processing.process_page_job(connection, tenant_id, job, settings)
    else:
        assert processing.process_page_job(connection, tenant_id, job, settings) == "completed"
    assert len(imagens) == 1
    assert not imagens[0].parent.exists()
    assert source_path.is_file()
