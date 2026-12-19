from dz23_api.page_processing import TEXT_LAYER_MIN_CHARS, select_processing_mode


def test_selects_text_layer_only_when_it_has_enough_content():
    assert select_processing_mode("texto jurídico confiável " * 2) == "text_layer"
    assert select_processing_mode("texto curto") == "ocr"
    assert select_processing_mode(None) == "ocr"
    assert TEXT_LAYER_MIN_CHARS == 20
