import subprocess

import pytest

from dz23_api.ocr import (
    OcrUnavailable,
    TesseractOcrEngine,
    confidence_state,
    parse_tesseract_tsv,
)


def test_parse_tesseract_tsv_returns_text_confidence_and_boxes():
    payload = (
        "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n"
        "5\t1\t1\t1\t1\t1\t10\t20\t30\t40\t80.0\tpetição\n"
        "5\t1\t1\t1\t1\t2\t45\t20\t20\t40\t60.0\tinicial\n"
    )

    result = parse_tesseract_tsv(payload)

    assert result.text == "petição inicial"
    assert result.confidence == 0.7
    assert result.boxes[0].left == 10
    assert result.boxes[1].width == 20


@pytest.mark.parametrize(
    ("confidence", "expected"),
    [(None, "indisponivel"), (0.6999, "baixa"), (0.70, "alta"), (0.91, "alta")],
)
def test_confidence_state_is_fail_closed_at_configured_threshold(confidence, expected):
    assert confidence_state(confidence, 0.70) == expected


def test_confidence_state_rejects_invalid_threshold():
    with pytest.raises(ValueError):
        confidence_state(0.9, 1.1)


def test_tesseract_receives_portuguese_language_and_safe_process_options(tmp_path, monkeypatch):
    image = tmp_path / "pagina-sintetica.png"
    image.write_bytes(b"synthetic image")
    binary = tmp_path / "tesseract"
    calls = []

    def fake_run(command, **kwargs):
        calls.append((command, kwargs))
        return subprocess.CompletedProcess(
            command,
            0,
            stdout=(
                "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n"
                "5\t1\t1\t1\t1\t1\t10\t20\t30\t40\t88.0\tpetição\n"
            ).encode(),
            stderr=b"",
        )

    monkeypatch.setattr("dz23_api.ocr.subprocess.run", fake_run)
    result = TesseractOcrEngine(str(binary)).recognize(image)

    assert result.text == "petição"
    assert calls[0][0][3:5] == ["-l", "por"]
    assert calls[0][1]["shell"] is False
    assert calls[0][1]["timeout"] == 120


def test_tesseract_rejects_invalid_language_before_process(tmp_path, monkeypatch):
    image = tmp_path / "pagina-sintetica.png"
    image.write_bytes(b"synthetic image")
    binary = tmp_path / "tesseract"
    monkeypatch.setattr("dz23_api.ocr.subprocess.run", lambda *_args, **_kwargs: pytest.fail())

    with pytest.raises(OcrUnavailable, match="idioma OCR inválido"):
        TesseractOcrEngine(str(binary), language="por;del").recognize(image)


def test_tesseract_accepts_language_variant_with_underscore(tmp_path, monkeypatch):
    image = tmp_path / "pagina-sintetica.png"
    image.write_bytes(b"synthetic image")
    binary = tmp_path / "tesseract"
    calls = []

    def fake_run(command, **kwargs):
        calls.append(command)
        return subprocess.CompletedProcess(command, 0, stdout=b"", stderr=b"")

    monkeypatch.setattr("dz23_api.ocr.subprocess.run", fake_run)
    TesseractOcrEngine(str(binary), language="chi_sim+por").recognize(image)

    assert calls[0][4] == "chi_sim+por"


def test_tesseract_nonzero_exit_is_unavailable(tmp_path, monkeypatch):
    image = tmp_path / "pagina-sintetica.png"
    image.write_bytes(b"synthetic image")
    binary = tmp_path / "tesseract"
    monkeypatch.setattr(
        "dz23_api.ocr.subprocess.run",
        lambda command, **kwargs: subprocess.CompletedProcess(
            command, 1, stdout=b"", stderr=b"erro"
        ),
    )

    with pytest.raises(OcrUnavailable, match="engine OCR retornou erro"):
        TesseractOcrEngine(str(binary)).recognize(image)
