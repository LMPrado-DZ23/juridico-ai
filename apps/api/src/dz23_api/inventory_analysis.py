"""Sugestões determinísticas para conferência do inventário, sem chamada a modelo."""

import re
import unicodedata
from collections.abc import Iterable
from uuid import UUID


def _normalize(value: str) -> str:
    return "".join(
        char
        for char in unicodedata.normalize("NFKD", value.casefold())
        if not unicodedata.combining(char)
    )


def classify_document(name: str, first_page: str | None = None) -> str:
    """Reconhece títulos explícitos. A sugestão exige conferência humana."""
    labels = ("peticao", "procuracao", "documento", "decisao", "intimacao", "indice")
    candidates = [line.strip() for line in (first_page or "").splitlines() if line.strip()]
    for candidate in [*candidates[:1], name]:
        normalized = _normalize(candidate).replace("_", " ")
        for label in labels:
            if re.match(rf"^{label}(?:\b|[-.])", normalized):
                return label
    return "nao_classificado"


def missing_references(
    documents: Iterable[tuple[UUID, str]],
    pages: Iterable[tuple[UUID, int, str | None]],
) -> list[tuple[UUID, int, str]]:
    """Lista anexos numerados explicitamente citados e não localizados por nome."""
    names = list(documents)
    results = []
    pattern = re.compile(r"\banexo\s+(\d+)\b")
    for document_id, page_number, content in pages:
        if not content:
            continue
        for number in dict.fromkeys(pattern.findall(_normalize(content))):
            if not any(
                other_id != document_id
                and re.search(
                    rf"\banexo\s+{re.escape(number)}\b", _normalize(name).replace("_", " ")
                )
                for other_id, name in names
            ):
                results.append((document_id, page_number, f"Anexo {number}"))
    return results
