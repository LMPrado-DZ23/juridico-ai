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


@pytest.mark.parametrize("confidence", [float("nan"), float("inf"), -0.1, 1.1])
def test_invalid_confidence_requires_review(confidence):
    assert confidence_state(confidence, 0.7) == "indisponivel"


@pytest.mark.parametrize("failure", ["timeout", "missing", "oversize"])
def test_tesseract_failures_are_not_success(tmp_path, monkeypatch, failure):
    image = tmp_path / "pagina.png"
    image.write_bytes(b"synthetic")

    def run(command, **kwargs):
        if failure == "timeout":
            raise subprocess.TimeoutExpired(command, 1)
        if failure == "missing":
            raise FileNotFoundError()
        return subprocess.CompletedProcess(command, 0, stdout=b"x" * 20, stderr=b"")

    monkeypatch.setattr("dz23_api.ocr.subprocess.run", run)
    with pytest.raises(OcrUnavailable):
        TesseractOcrEngine(str(tmp_path / "tesseract"), max_output_bytes=10).recognize(image)


def test_invalid_tsv_confidences_do_not_make_page_ready():
    result = parse_tesseract_tsv("text\tconf\ntexto\tnan\noutro\t120\n")
    assert result.confidence is None
    assert confidence_state(result.confidence, 0.7) == "indisponivel"


@pytest.mark.parametrize("invalid", ["nan", "inf", "-1", "101", "", "inválida"])
def test_mixed_word_confidences_preserve_text_and_require_review(invalid):
    result = parse_tesseract_tsv(f"text\tconf\npetição\t98\ninicial\t{invalid}\n")

    assert result.text == "petição inicial"
    assert len(result.boxes) == 2
    assert result.confidence is None
    assert confidence_state(result.confidence, 0.7) == "indisponivel"
