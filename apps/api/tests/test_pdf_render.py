from pathlib import Path

import pytest
from PIL import Image
from pypdf import PdfWriter

from dz23_api.pdf_render import PdfRenderUnavailable, render_pdf_page


def _pdf(path: Path, pages: int = 1) -> None:
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=612, height=792)
    with path.open("wb") as handle:
        writer.write(handle)


def test_render_pdf_page_writes_one_png_with_expected_dimensions(tmp_path: Path):
    source = tmp_path / "source.pdf"
    _pdf(source)

    rendered = render_pdf_page(source, 1, tmp_path / "rendered", dpi=72)

    assert rendered.path.suffix == ".png"
    assert rendered.path.is_file()
    assert rendered.width == 612
    assert rendered.height == 792
    with Image.open(rendered.path) as image:
        assert image.size == (612, 792)


def test_render_pdf_page_rejects_page_over_pixel_budget(tmp_path: Path):
    source = tmp_path / "source.pdf"
    _pdf(source)

    with pytest.raises(PdfRenderUnavailable, match="orçamento de pixels"):
        render_pdf_page(source, 1, tmp_path / "rendered", dpi=200, max_pixels=100)
