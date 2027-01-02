import pytest

from dz23_api.page_processing import (
    TEXT_LAYER_MIN_CHARS,
    PageProcessingUnsupported,
    _read_text_layer,
    select_processing_mode,
)


def test_selects_text_layer_only_when_it_has_enough_content():
    assert select_processing_mode("texto jurídico confiável " * 2) == "text_layer"
    assert select_processing_mode("texto curto") == "ocr"
    assert select_processing_mode(None) == "ocr"
    assert TEXT_LAYER_MIN_CHARS == 20


def test_image_has_no_text_layer_and_is_delegated_to_ocr(tmp_path):
    image = tmp_path / "pagina.png"
    image.write_bytes(b"synthetic image bytes")

    assert _read_text_layer(image, image.name, 1) == ""


def test_unsupported_document_does_not_silently_enter_ocr(tmp_path):
    document = tmp_path / "pagina.docx"
    document.write_bytes(b"synthetic document bytes")

    with pytest.raises(PageProcessingUnsupported):
        _read_text_layer(document, document.name, 1)
