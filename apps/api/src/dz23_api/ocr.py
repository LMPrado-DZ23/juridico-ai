from __future__ import annotations

import csv
import io
import math
import os
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

ConfidenceState = Literal["alta", "baixa", "indisponivel"]
# Tesseract aceita códigos ISO simples e variantes como chi_sim/deu_frak.
# A lista continua restrita a tokens alfanuméricos separados por `_` e `+`;
# nenhum argumento de shell ou caminho é aceito.
_LANGUAGE_CODE = re.compile(r"^[A-Za-z0-9_]+(?:\+[A-Za-z0-9_]+)*$")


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


def confidence_state(confidence: float | None, threshold: float) -> ConfidenceState:
    """Classifica a confiança sem permitir que ausência de medição vire sucesso."""

    if not 0 <= threshold <= 1:
        raise ValueError("limiar de confiança deve estar entre 0 e 1")
    if confidence is None or not math.isfinite(confidence) or not 0 <= confidence <= 1:
        return "indisponivel"
    return "alta" if confidence >= threshold else "baixa"


class OcrUnavailable(RuntimeError):
    """OCR is not configured or could not run safely."""


def parse_tesseract_tsv(payload: str) -> OcrResult:
    boxes: list[OcrBox] = []
    invalid_word = False
    for row in csv.DictReader(io.StringIO(payload), delimiter="\t"):
        text = (row.get("text") or "").strip()
        if not text:
            continue  # Linhas estruturais do Tesseract não representam palavras.
        try:
            confidence = float(row.get("conf") or "")
            if not math.isfinite(confidence) or not 0 <= confidence <= 100:
                raise ValueError("confiança inválida")
        except ValueError:
            invalid_word = True
            confidence = 0
        try:
            left = int(row.get("left", "0"))
            top = int(row.get("top", "0"))
            width = int(row.get("width", "0"))
            height = int(row.get("height", "0"))
        except (TypeError, ValueError):
            invalid_word = True
            left = top = width = height = 0
        boxes.append(OcrBox(text, left, top, width, height, confidence / 100))
    text = " ".join(box.text for box in boxes)
    # Uma palavra sem medição válida invalida a confiança da página inteira.
    # O texto continua disponível para conferência e o processamento marca ilegivel.
    confidence = (
        sum(box.confidence for box in boxes) / len(boxes) if boxes and not invalid_word else None
    )
    return OcrResult(text=text, confidence=confidence, boxes=tuple(boxes))


@dataclass(frozen=True, slots=True)
class TesseractOcrEngine:
    binary: str
    timeout_seconds: int = 120
    max_output_bytes: int = 10 * 1024 * 1024
    language: str = "por"

    def recognize(self, image_path: Path) -> OcrResult:
        if not image_path.is_file():
            raise OcrUnavailable("imagem da página não encontrada")
        if not os.path.isabs(self.binary):
            raise OcrUnavailable(
                "binário OCR deve ser um caminho absoluto configurado pelo servidor"
            )
        if not _LANGUAGE_CODE.fullmatch(self.language):
            raise OcrUnavailable("idioma OCR inválido")
        try:
            completed = subprocess.run(
                [
                    self.binary,
                    str(image_path),
                    "stdout",
                    "-l",
                    self.language,
                    "--psm",
                    "3",
                    "tsv",
                ],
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
