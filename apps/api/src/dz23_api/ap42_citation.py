"""Conferência determinística de citações para a AP-42.

Este módulo não consulta a internet nem escolhe uma jurisprudência. O catálogo
de fontes é fornecido pelo chamador e, nesta fatia, deve conter somente fontes
sintéticas controladas pelos testes. Uma citação só pode ser confirmada quando
URL, identificador, data, trecho, oficialidade, verificabilidade e escopo
coincidem.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date
from enum import StrEnum
from urllib.parse import urlparse


class CitationState(StrEnum):
    """Estados públicos e determinísticos da conferência."""

    CONFIRMADA = "CONFIRMADA"
    FONTE_AUSENTE = "FONTE_AUSENTE"
    FONTE_NAO_OFICIAL = "FONTE_NAO_OFICIAL"
    DATA_INVALIDA = "DATA_INVALIDA"
    DATA_DIVERGENTE = "DATA_DIVERGENTE"
    TRECHO_AUSENTE = "TRECHO_AUSENTE"
    TRECHO_DIVERGENTE = "TRECHO_DIVERGENTE"
    NAO_ENCONTRADA = "NAO_ENCONTRADA"
    NAO_VERIFICAVEL = "NAO_VERIFICAVEL"
    FORA_DO_ESCOPO = "FORA_DO_ESCOPO"


@dataclass(frozen=True, slots=True)
class CitationRequest:
    """Dados apresentados para conferência, sem aceitar ausência silenciosa."""

    citation_id: str
    tenant_id: str
    case_id: str
    source_url: str | None
    source_identifier: str | None
    publication_date: str | None
    excerpt: str | None


@dataclass(frozen=True, slots=True)
class CitationSource:
    """Registro de fonte injetado pelo chamador (sintético nesta AP)."""

    source_url: str
    source_identifier: str
    publication_date: str
    excerpt: str
    tenant_id: str
    case_id: str
    official: bool = True
    verifiable: bool = True


@dataclass(frozen=True, slots=True)
class CitationAccessScope:
    """Escopo já derivado da identidade autenticada do solicitante."""

    tenant_id: str
    case_id: str


@dataclass(frozen=True, slots=True)
class CitationVerification:
    """Resultado sem dados da fonte quando a conferência não foi confirmada."""

    citation_id: str
    state: CitationState
    confirmed: bool
    source_url: str | None = None
    source_identifier: str | None = None
    publication_date: str | None = None
    excerpt: str | None = None


SourceKey = tuple[str, str]


def _is_https_url(value: str | None) -> bool:
    if not value:
        return False
    parsed = urlparse(value.strip())
    return (
        parsed.scheme == "https"
        and bool(parsed.netloc)
        and not parsed.username
        and not parsed.password
    )


def _parse_iso_date(value: str | None) -> date | None:
    if value is None or len(value) != 10 or value[4] != "-" or value[7] != "-":
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def _normalized_excerpt(value: str | None) -> str | None:
    if value is None:
        return None
    normalized = value.replace("\r\n", "\n").replace("\r", "\n").strip()
    return normalized or None


def _result(request: CitationRequest, state: CitationState) -> CitationVerification:
    return CitationVerification(citation_id=request.citation_id, state=state, confirmed=False)


def verify_citation(
    request: CitationRequest,
    *,
    access_scope: CitationAccessScope,
    sources: Mapping[SourceKey, CitationSource],
) -> CitationVerification:
    """Confere uma citação contra um catálogo já autorizado.

    A ordem das validações é parte do contrato: contexto, campos obrigatórios,
    formato, existência, escopo, oficialidade/verificabilidade, data e trecho.
    Assim, a mesma entrada sempre produz o mesmo estado e nenhum estado de
    falha pode ser tratado como confirmação.
    """

    if request.tenant_id != access_scope.tenant_id or request.case_id != access_scope.case_id:
        return _result(request, CitationState.FORA_DO_ESCOPO)

    if not request.source_url or not request.source_identifier:
        return _result(request, CitationState.FONTE_AUSENTE)
    if not _is_https_url(request.source_url):
        return _result(request, CitationState.NAO_VERIFICAVEL)

    requested_date = _parse_iso_date(request.publication_date)
    if requested_date is None:
        return _result(request, CitationState.DATA_INVALIDA)

    requested_excerpt = _normalized_excerpt(request.excerpt)
    if requested_excerpt is None:
        return _result(request, CitationState.TRECHO_AUSENTE)

    key = (request.source_url.strip(), request.source_identifier.strip())
    source = sources.get(key)
    if source is None:
        return _result(request, CitationState.NAO_ENCONTRADA)

    if source.tenant_id != access_scope.tenant_id or source.case_id != access_scope.case_id:
        # A catálogo não pré-filtrado não pode revelar que a chave existe
        # em outro tenant ou caso; para o solicitante, ela é indistinguível
        # de uma fonte ausente.
        return _result(request, CitationState.NAO_ENCONTRADA)
    if not source.official:
        return _result(request, CitationState.FONTE_NAO_OFICIAL)
    if not source.verifiable or not _is_https_url(source.source_url):
        return _result(request, CitationState.NAO_VERIFICAVEL)

    source_date = _parse_iso_date(source.publication_date)
    source_excerpt = _normalized_excerpt(source.excerpt)
    if source_date is None or source_excerpt is None or not source.source_identifier.strip():
        return _result(request, CitationState.NAO_VERIFICAVEL)
    if source_date != requested_date:
        return _result(request, CitationState.DATA_DIVERGENTE)
    if source_excerpt != requested_excerpt:
        return _result(request, CitationState.TRECHO_DIVERGENTE)

    return CitationVerification(
        citation_id=request.citation_id,
        state=CitationState.CONFIRMADA,
        confirmed=True,
        source_url=source.source_url,
        source_identifier=source.source_identifier,
        publication_date=source_date.isoformat(),
        excerpt=source_excerpt,
    )
