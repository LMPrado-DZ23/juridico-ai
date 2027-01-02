"""Contrato fail-closed para pesquisa jurídica no editor e nas citações.

Esta fatia não consulta a internet, não conhece SDKs e não habilita fontes. Ela
define apenas a fronteira de domínio que uma futura fonte licenciada deverá
cumprir. O único adaptador fornecido é em memória e sintético, para testes de
contrato. Uma fonte com licença pendente, cobertura sem evidência ou transporte
externo é recusada antes da pesquisa.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import date
from enum import StrEnum
from typing import Final
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ResearchKind(StrEnum):
    """Tipo de material que pode ser pesquisado."""

    LAW = "lei"
    JURISPRUDENCE = "jurisprudencia"


class ResearchSurface(StrEnum):
    """Os únicos contextos de produto previstos para esta pesquisa."""

    EDITOR = "editor"
    CITATION_CONFERENCE = "conferencia_citacoes"


class LicenseStatus(StrEnum):
    """Estado publicável da avaliação de permissão da fonte."""

    APPROVED = "aprovada"
    PENDING = "pendente"
    REJECTED = "rejeitada"


class AdapterTransport(StrEnum):
    """Transporte permitido nesta fatia."""

    SYNTHETIC_MEMORY = "memoria_sintetica"
    EXTERNAL = "externo"


class SourceLicense(BaseModel):
    """Registro mínimo de licença, sem presumir que a licença foi conferida."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    status: LicenseStatus
    name: str = Field(min_length=1, max_length=200)
    evidence_id: str = Field(min_length=1, max_length=200)
    terms_version: str = Field(min_length=1, max_length=100)

    @field_validator("name", "evidence_id", "terms_version")
    @classmethod
    def _trim_text(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("campo de licença inválido")
        return value


class CoverageEvidence(BaseModel):
    """Evidência rastreável que sustenta uma declaração de cobertura."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    evidence_id: str = Field(min_length=1, max_length=200)
    basis: str = Field(min_length=1, max_length=500)
    assessed_on: date

    @field_validator("evidence_id", "basis")
    @classmethod
    def _trim_text(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("evidência de cobertura inválida")
        return value


class CoverageDeclaration(BaseModel):
    """Cobertura explícita, incluindo o que não deve ser anunciado."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    statement: str = Field(min_length=1, max_length=500)
    included: tuple[str, ...] = Field(min_length=1, max_length=50)
    not_covered: tuple[str, ...] = Field(min_length=1, max_length=50)
    evidence: CoverageEvidence

    @field_validator("statement")
    @classmethod
    def _trim_statement(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("declaração de cobertura inválida")
        return value

    @field_validator("included", "not_covered")
    @classmethod
    def _validate_items(cls, values: tuple[str, ...]) -> tuple[str, ...]:
        cleaned = tuple(item.strip() for item in values)
        if any(not item or any(ord(char) < 0x20 for char in item) for item in cleaned):
            raise ValueError("item de cobertura inválido")
        return cleaned


class LicensedSource(BaseModel):
    """Fonte que pode ser usada somente após licença e cobertura comprovadas."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    source_id: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=200)
    kind: ResearchKind
    stable_url: str = Field(min_length=1, max_length=2_000)
    license: SourceLicense
    coverage: CoverageDeclaration

    @field_validator("source_id", "name")
    @classmethod
    def _trim_identity(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("identidade de fonte inválida")
        return value

    @field_validator("stable_url")
    @classmethod
    def _require_https_url(cls, value: str) -> str:
        parsed = urlparse(value.strip())
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError("a fonte precisa de link HTTPS")
        return value.strip()


class ResearchRequest(BaseModel):
    """Pedido limitado ao editor ou à conferência de citações."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    query: str = Field(min_length=1, max_length=500)
    kind: ResearchKind
    surface: ResearchSurface
    tenant_id: str = Field(min_length=1, max_length=128)
    case_id: str = Field(min_length=1, max_length=128)
    as_of: date | None = None
    max_results: int = Field(default=10, ge=1, le=50)

    @field_validator("query", "tenant_id", "case_id")
    @classmethod
    def _trim_request_text(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("campo de pesquisa inválido")
        return value


class LegalResearchResult(BaseModel):
    """Resultado exibível: link, trecho, data e limites são obrigatórios."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    result_id: str = Field(min_length=1, max_length=128)
    source_id: str = Field(min_length=1, max_length=100)
    kind: ResearchKind
    title: str = Field(min_length=1, max_length=500)
    link: str = Field(min_length=1, max_length=2_000)
    excerpt: str = Field(min_length=1, max_length=10_000)
    publication_date: date
    coverage: CoverageDeclaration

    @field_validator("result_id", "source_id", "title", "excerpt")
    @classmethod
    def _require_visible_text(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("resultado incompleto")
        return value

    @field_validator("link")
    @classmethod
    def _require_result_link(cls, value: str) -> str:
        parsed = urlparse(value.strip())
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError("resultado sem link HTTPS")
        return value.strip()


class ResearchResponse(BaseModel):
    """Resposta pronta para o editor, sem transformar ausência em inexistência."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    results: tuple[LegalResearchResult, ...]
    coverage_notice: str = Field(min_length=1, max_length=1_000)
    source_id: str = Field(min_length=1, max_length=100)

    @field_validator("coverage_notice")
    @classmethod
    def _require_notice(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 0x20 for char in value):
            raise ValueError("aviso de cobertura obrigatório")
        return value


class ResearchAdapter(ABC):
    """Interface sem acesso implícito à rede ou a uma base não autorizada."""

    transport: Final[AdapterTransport] = AdapterTransport.SYNTHETIC_MEMORY

    @property
    @abstractmethod
    def source(self) -> LicensedSource:
        """Fonte declarada pelo adaptador."""

    @abstractmethod
    def search(self, request: ResearchRequest) -> tuple[LegalResearchResult, ...]:
        """Pesquisa; implementações externas não são aceitas por esta fatia."""


class SyntheticLicensedAdapter(ResearchAdapter):
    """Adaptador local para fixtures sintéticas, sem qualquer chamada externa."""

    def __init__(self, source: LicensedSource, results: tuple[LegalResearchResult, ...]) -> None:
        if source.license.status is not LicenseStatus.APPROVED:
            raise ValueError("fonte sem licença aprovada")
        if any(result.source_id != source.source_id for result in results):
            raise ValueError("resultado fora da fonte declarada")
        if any(result.kind is not source.kind for result in results):
            raise ValueError("resultado fora do tipo da fonte")
        self._source = source
        self._results = results

    @property
    def source(self) -> LicensedSource:
        return self._source

    def search(self, request: ResearchRequest) -> tuple[LegalResearchResult, ...]:
        if request.kind is not self.source.kind:
            return ()
        query = request.query.casefold()
        matching = tuple(
            result
            for result in self._results
            if result.kind is request.kind
            and result.source_id == self.source.source_id
            and (request.as_of is None or result.publication_date <= request.as_of)
            and (query in result.title.casefold() or query in result.excerpt.casefold())
        )
        return matching[: request.max_results]


def research_with_adapter(request: ResearchRequest, adapter: ResearchAdapter) -> ResearchResponse:
    """Executa somente um adaptador sintético com fonte licenciada.

    A checagem de transporte ocorre antes de chamar ``search``. Assim, uma
    implementação marcada como externa não tem sequer a oportunidade de abrir
    uma conexão nesta fronteira. A implementação de fontes reais será uma
    fatia posterior, após G3/G4/G5 e revisão jurídica.
    """

    if adapter.transport is not AdapterTransport.SYNTHETIC_MEMORY:
        raise ValueError("chamada externa de fonte não é permitida na AP-43")
    source = adapter.source
    if source.license.status is not LicenseStatus.APPROVED:
        raise ValueError("fonte sem licença aprovada")
    if not source.coverage.evidence.evidence_id.strip():
        raise ValueError("cobertura sem evidência")

    raw_results = adapter.search(request)
    results = tuple(LegalResearchResult.model_validate(result) for result in raw_results)
    if any(result.source_id != source.source_id for result in results):
        raise ValueError("resultado fora da fonte declarada")
    if any(result.kind is not request.kind for result in results):
        raise ValueError("resultado fora do tipo pesquisado")

    notice = (
        f"Cobertura limitada: {source.coverage.statement} "
        f"Não cobre: {', '.join(source.coverage.not_covered)}."
    )
    return ResearchResponse(
        results=results,
        coverage_notice=notice,
        source_id=source.source_id,
    )
