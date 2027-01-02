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
    """Lista referências previstas no inventário e não localizadas por nome.

    O detector é deliberadamente determinístico: cobre ``Anexo N`` e as duas
    formas textuais usadas pelo contrato visual do inventário (``Nota fiscal do
    reparo`` e ``Procuração da loja``). Não tenta resolver referências livres
    nem inferir documentos por linguagem natural.
    """
    names = list(documents)
    results = []
    numeric_pattern = re.compile(r"\banexo\s+(\d+)\b")
    named_patterns = (
        (
            re.compile(r"\bnota\s+fiscal\s+do\s+reparo\b"),
            "Nota fiscal do reparo",
            ("nota", "fiscal", "reparo"),
        ),
        (re.compile(r"\bprocuracao\s+da\s+loja\b"), "Procuração da loja", ("procuracao", "loja")),
    )

    def document_matches_tokens(name: str, tokens: tuple[str, ...]) -> bool:
        normalized_name = _normalize(name).replace("_", " ").replace("-", " ")
        return all(re.search(rf"\b{re.escape(token)}\b", normalized_name) for token in tokens)

    for document_id, page_number, content in pages:
        if not content:
            continue
        normalized_content = _normalize(content)
        for number in dict.fromkeys(numeric_pattern.findall(normalized_content)):
            if not any(
                other_id != document_id
                and re.search(
                    rf"\banexo\s+{re.escape(number)}\b", _normalize(name).replace("_", " ")
                )
                for other_id, name in names
            ):
                results.append((document_id, page_number, f"Anexo {number}"))
        for pattern, label, tokens in named_patterns:
            if pattern.search(normalized_content) and not any(
                other_id != document_id and document_matches_tokens(name, tokens)
                for other_id, name in names
            ):
                results.append((document_id, page_number, label))
    return results
