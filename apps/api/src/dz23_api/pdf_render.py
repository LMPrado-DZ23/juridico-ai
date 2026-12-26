from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import pypdfium2 as pdfium


class PdfRenderUnavailable(RuntimeError):
    """The configured PDF page cannot be rendered safely on this worker."""


@dataclass(frozen=True, slots=True)
class RenderedPage:
    path: Path
    width: int
    height: int
    dpi: int


def render_pdf_page(
    pdf_path: Path,
    page_number: int,
    output_dir: Path,
    *,
    dpi: int = 200,
    max_pixels: int = 25_000_000,
) -> RenderedPage:
    """Render one 1-based PDF page to a temporary PNG with a pixel budget."""

    if not pdf_path.is_file():
        raise PdfRenderUnavailable("arquivo PDF não encontrado")
    if page_number < 1:
        raise PdfRenderUnavailable("número de página inválido")
    if dpi < 72 or dpi > 600:
        raise PdfRenderUnavailable("DPI de renderização fora do limite permitido")
    if max_pixels < 1:
        raise PdfRenderUnavailable("orçamento de pixels inválido")

    try:
        document = pdfium.PdfDocument(str(pdf_path))
        if page_number > len(document):
            raise PdfRenderUnavailable("página não existe no PDF")
        page = document[page_number - 1]
        width_pt, height_pt = page.get_size()
        scale = dpi / 72
        width = max(1, round(width_pt * scale))
        height = max(1, round(height_pt * scale))
        if width * height > max_pixels:
            raise PdfRenderUnavailable("página excede o orçamento de pixels")
        output_dir.mkdir(parents=True, exist_ok=True)
        output_path = output_dir / f"page-{page_number}.png"
        bitmap = page.render(scale=scale, rev_byteorder=True)
        bitmap.to_pil().save(output_path, format="PNG", optimize=False)
        return RenderedPage(output_path, width, height, dpi)
    except PdfRenderUnavailable:
        raise
    except Exception as exc:
        raise PdfRenderUnavailable(f"falha ao renderizar página PDF: {exc}") from exc
