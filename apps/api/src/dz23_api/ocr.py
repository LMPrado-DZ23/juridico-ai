from __future__ import annotations

import csv
import io
import os
import subprocess
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True, slots=True)
class OcrBox:
    text: str
    left: int
    top: int
    width: int
    height: int
    confidence: float


@dataclass(frozen=True, slots=True)
class OcrResult:
    text: str
    confidence: float | None
    boxes: tuple[OcrBox, ...]


class OcrUnavailable(RuntimeError):
    """OCR is not configured or could not run safely."""


def parse_tesseract_tsv(payload: str) -> OcrResult:
    boxes: list[OcrBox] = []
    for row in csv.DictReader(io.StringIO(payload), delimiter="\t"):
        text = (row.get("text") or "").strip()
        try:
            confidence = float(row.get("conf", "-1"))
            left = int(row.get("left", "0"))
            top = int(row.get("top", "0"))
            width = int(row.get("width", "0"))
            height = int(row.get("height", "0"))
        except ValueError:
            continue
        if not text or confidence < 0:
            continue
        boxes.append(OcrBox(text, left, top, width, height, confidence / 100))
    text = " ".join(box.text for box in boxes)
    confidence = sum(box.confidence for box in boxes) / len(boxes) if boxes else None
    return OcrResult(text=text, confidence=confidence, boxes=tuple(boxes))


@dataclass(frozen=True, slots=True)
class TesseractOcrEngine:
    binary: str
    timeout_seconds: int = 120
    max_output_bytes: int = 10 * 1024 * 1024

    def recognize(self, image_path: Path) -> OcrResult:
        if not image_path.is_file():
            raise OcrUnavailable("imagem da página não encontrada")
        if not os.path.isabs(self.binary):
            raise OcrUnavailable(
                "binário OCR deve ser um caminho absoluto configurado pelo servidor"
            )
        try:
            completed = subprocess.run(
                [self.binary, str(image_path), "stdout", "--psm", "3", "tsv"],
                check=False,
                capture_output=True,
                timeout=self.timeout_seconds,
                shell=False,
                cwd=image_path.parent,
                env={"PATH": os.environ.get("PATH", "")},
            )
        except (OSError, subprocess.TimeoutExpired) as exc:
            raise OcrUnavailable("execução OCR indisponível ou excedeu o timeout") from exc
        if completed.returncode != 0:
            raise OcrUnavailable("engine OCR retornou erro")
        if len(completed.stdout) > self.max_output_bytes:
            raise OcrUnavailable("saída OCR excede o limite configurado")
        return parse_tesseract_tsv(completed.stdout.decode("utf-8", errors="replace"))
