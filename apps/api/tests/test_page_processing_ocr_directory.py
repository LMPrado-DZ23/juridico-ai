from pathlib import Path
from types import SimpleNamespace
from uuid import uuid4

import pytest

from dz23_api import page_processing as processing


@pytest.mark.parametrize("falha", [False, True])
def test_ocr_temporario_permanece_junto_ao_documento(tmp_path, monkeypatch, falha):
    source = tmp_path / "object"
    source.write_bytes(b"documento sintetico")
    render_dirs = []
    tenant = uuid4()
    job = SimpleNamespace(
        document_id=uuid4(), page_id=uuid4(), job_id=uuid4(), page_number=1, fencing_token=1
    )
    settings = SimpleNamespace(
        ocr_tesseract_binary="synthetic",
        ocr_timeout_seconds=1,
        ocr_max_output_bytes=1024,
        ocr_min_confidence=0.7,
        pdf_render_dpi=72,
        pdf_render_max_pixels=1000000,
    )

    class Connection:
        def execute(self, sql, params):
            self.row = (
                ("auto.pdf", "key")
                if "SELECT d.original_name" in sql
                else ("local",)
                if "SELECT storage_backend" in sql
                else (job.job_id,)
            )
            return self

        def fetchone(self):
            return self.row

    def render(path, page, directory, **kwargs):
        assert path == source
        assert directory.parent == source.parent
        render_dirs.append(directory)
        image = directory / "page.png"
        image.write_bytes(b"imagem sintetica")
        return SimpleNamespace(path=image)

    class Engine:
        def __init__(self, *args):
            pass

        def recognize(self, path: Path):
            assert path.is_file()
            if falha:
                raise ValueError("falha sintetica")
            return SimpleNamespace(text="texto sintetico", confidence=0.9)

    monkeypatch.setattr(processing, "_local_document_path", lambda *args: source)
    monkeypatch.setattr(processing, "_read_text_layer", lambda *args: "")
    monkeypatch.setattr(processing, "render_pdf_page", render)
    monkeypatch.setattr(processing, "TesseractOcrEngine", Engine)
    if falha:
        with pytest.raises(ValueError, match="falha sintetica"):
            processing.process_page_job(Connection(), tenant, job, settings)
    else:
        assert processing.process_page_job(Connection(), tenant, job, settings) == "completed"
    assert len(render_dirs) == 1 and not render_dirs[0].exists()
    assert source.read_bytes() == b"documento sintetico"
