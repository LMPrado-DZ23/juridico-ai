"""Contratos determinísticos para seleção econômica e orçamento de IA.

Esta fatia não chama provedores, não lê o cofre e não persiste uso. Recebe
somente catálogo e autorizações já verificadas por camadas superiores. A
política é deliberadamente fail-closed: ausência de preço, modelo não
homologado, autorização incompleta ou resposta divergente bloqueiam a decisão.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping, Sequence
from enum import StrEnum
from typing import Final

from pydantic import BaseModel, ConfigDict, Field, StrictInt, field_validator, model_validator

from dz23_api.ai_credentials import AiProvider


class SelectionError(ValueError):
    """Erro de política que deve impedir qualquer chamada ao provedor."""


def _clean_identifier(value: str, label: str) -> str:
    value = value.strip()
    if not value or any(ord(char) < 0x20 for char in value):
        raise ValueError(f"identificador de {label} inválido")
    return value


class TaskKind(StrEnum):
    CLASSIFICATION = "classification"
    EXTRACTION = "extraction"
    SUMMARY = "summary"
    TIMELINE = "timeline"
    EVIDENCE_ANALYSIS = "evidence_analysis"
    DRAFT = "draft"
    CRITIQUE = "critique"
    FINAL_REVIEW = "final_review"


class SelectionMode(StrEnum):
    AUTOMATIC = "automatic"
    ECONOMY = "economy"
    MAXIMUM_QUALITY = "maximum_quality"
    MANUAL = "manual"


class ModelCandidate(BaseModel):
    """Entrada da lista homologada para uma tarefa específica.

    Preços são inteiros em micros de real por mil tokens. Isso evita arredar
    valores durante a escolha e mantém a estimativa reproduzível.
    """

    model_config = ConfigDict(extra="forbid", frozen=True)

    provider: AiProvider
    model: str = Field(min_length=1, max_length=128)
    tasks: frozenset[TaskKind] = Field(min_length=1)
    quality_rank: StrictInt = Field(ge=1, le=100)
    input_micros_per_1k: StrictInt = Field(gt=0)
    output_micros_per_1k: StrictInt = Field(gt=0)
    max_input_tokens: StrictInt = Field(gt=0)
    max_output_tokens: StrictInt = Field(gt=0)
    homologated: bool = False
    revoked: bool = False
    sequence: int = Field(ge=1)

    @field_validator("model")
    @classmethod
    def _model_identifier(cls, value: str) -> str:
        return _clean_identifier(value, "modelo")

    def estimate_micros(self, *, input_tokens: int, output_tokens: int) -> int:
        if (
            type(input_tokens) is not int
            or type(output_tokens) is not int
            or input_tokens < 0
            or output_tokens < 0
        ):
            raise SelectionError("quantidade de tokens inválida")
        if input_tokens > self.max_input_tokens:
            raise SelectionError("entrada excede a capacidade do modelo")
        if output_tokens > self.max_output_tokens:
            raise SelectionError("saída excede a capacidade do modelo")
        return (
            input_tokens * self.input_micros_per_1k
            + output_tokens * self.output_micros_per_1k
            + 999
        ) // 1000


class ProviderAuthorization(BaseModel):
    """Autorização explícita do par provedor/modelo para uma empresa."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    company_id: str = Field(min_length=1, max_length=128)
    provider: AiProvider
    models: frozenset[str] = Field(min_length=1)
    enabled: bool = False

    @field_validator("company_id")
    @classmethod
    def _company_identifier(cls, value: str) -> str:
        return _clean_identifier(value, "empresa")

    @field_validator("models")
    @classmethod
    def _model_identifiers(cls, value: frozenset[str]) -> frozenset[str]:
        return frozenset(_clean_identifier(item, "modelo") for item in value)


class ModelSelectionCatalog(BaseModel):
    """Catálogo imutável da lista homologada recebida pela política."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    candidates: tuple[ModelCandidate, ...] = Field(min_length=1)
    sequence: StrictInt = Field(ge=1)

    @model_validator(mode="after")
    def _unique_candidates(self) -> ModelSelectionCatalog:
        keys = [
            (item.provider, item.model, task) for item in self.candidates for task in item.tasks
        ]
        if len(keys) != len(set(keys)):
            raise ValueError("catálogo contém modelo repetido para a tarefa")
        return self

    def for_task(self, task: TaskKind) -> tuple[ModelCandidate, ...]:
        return tuple(candidate for candidate in self.candidates if task in candidate.tasks)


class TokenEstimate(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    input_tokens: StrictInt = Field(ge=0)
    output_tokens: StrictInt = Field(ge=0)

    @model_validator(mode="after")
    def _must_have_tokens(self) -> TokenEstimate:
        if self.input_tokens + self.output_tokens == 0:
            raise ValueError("a estimativa precisa conter tokens")
        return self


class BudgetLimit(BaseModel):
    """Teto de uma camada: ação, caso, pessoa ou empresa."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    max_tokens: StrictInt = Field(gt=0)
    max_micros: StrictInt = Field(gt=0)


class BudgetUsage(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    tokens: StrictInt = Field(ge=0)
    micros: StrictInt = Field(ge=0)


class BudgetSnapshot(BaseModel):
    """Uso atual e limites independentes para as quatro dimensões do plano."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    action: tuple[BudgetLimit, BudgetUsage]
    case: tuple[BudgetLimit, BudgetUsage]
    person: tuple[BudgetLimit, BudgetUsage]
    company: tuple[BudgetLimit, BudgetUsage]


class SelectionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    company_id: str = Field(min_length=1, max_length=128)
    task: TaskKind
    mode: SelectionMode = SelectionMode.AUTOMATIC
    estimate: TokenEstimate
    manual_provider: AiProvider | None = None
    manual_model: str | None = None

    @field_validator("company_id")
    @classmethod
    def _company_identifier(cls, value: str) -> str:
        return _clean_identifier(value, "empresa")

    @field_validator("manual_model")
    @classmethod
    def _manual_model_identifier(cls, value: str | None) -> str | None:
        return None if value is None else _clean_identifier(value, "modelo")

    @model_validator(mode="after")
    def _manual_pair(self) -> SelectionRequest:
        if self.mode is SelectionMode.MANUAL:
            if not self.manual_provider or not self.manual_model:
                raise ValueError("escolha manual exige provedor e modelo")
        elif self.manual_provider or self.manual_model:
            raise ValueError("modelo manual só pode ser usado no modo manual")
        return self


class ModelSelection(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    provider: AiProvider
    model: str
    estimated_micros: StrictInt = Field(gt=0)
    catalog_sequence: StrictInt = Field(ge=1)
    homologated: bool
    mode: SelectionMode

    @field_validator("model")
    @classmethod
    def _model_identifier(cls, value: str) -> str:
        return _clean_identifier(value, "modelo")


class ProviderResponseIdentity(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    provider: AiProvider | None = None
    model: str | None = None


def _authorized(
    candidate: ModelCandidate,
    *,
    company_id: str,
    authorizations: Iterable[ProviderAuthorization],
) -> bool:
    matches = [
        auth
        for auth in authorizations
        if auth.company_id == company_id
        and auth.provider is candidate.provider
        and candidate.model in auth.models
    ]
    return bool(matches) and all(auth.enabled for auth in matches)


def _budget_allows(snapshot: BudgetSnapshot, *, tokens: int, micros: int) -> bool:
    return all(
        usage.tokens + tokens <= limit.max_tokens and usage.micros + micros <= limit.max_micros
        for limit, usage in (
            snapshot.action,
            snapshot.case,
            snapshot.person,
            snapshot.company,
        )
    )


def select_model(
    request: SelectionRequest,
    *,
    catalog: ModelSelectionCatalog,
    authorizations: Sequence[ProviderAuthorization],
    budget: BudgetSnapshot,
) -> ModelSelection:
    """Escolhe um candidato autorizado e dentro de todos os tetos.

    No modo automático/economia a ordenação é sempre custo, depois qualidade,
    provedor, modelo e sequência para eliminar qualquer dependência de ordem de
    entrada. O modo manual continua exigindo homologação; modelo não homologado
    nunca é aceito por este contrato.
    """

    candidates = [
        candidate
        for candidate in catalog.for_task(request.task)
        if candidate.homologated
        and not candidate.revoked
        and _authorized(candidate, company_id=request.company_id, authorizations=authorizations)
    ]
    if not candidates:
        if request.mode is SelectionMode.MANUAL:
            raise SelectionError("modelo manual não homologado ou autorizado para a tarefa")
        raise SelectionError("nenhum modelo homologado e autorizado para a tarefa")

    if request.mode is SelectionMode.MANUAL:
        candidates = [
            candidate
            for candidate in candidates
            if candidate.provider is request.manual_provider
            and candidate.model == request.manual_model
        ]
        if not candidates:
            raise SelectionError("modelo manual não homologado ou autorizado para a tarefa")

    priced: list[tuple[ModelCandidate, int]] = []
    for candidate in candidates:
        try:
            estimated = candidate.estimate_micros(
                input_tokens=request.estimate.input_tokens,
                output_tokens=request.estimate.output_tokens,
            )
        except SelectionError:
            continue
        priced.append((candidate, estimated))

    if not priced:
        raise SelectionError("orçamento ou capacidade insuficiente para os modelos autorizados")

    if request.mode is SelectionMode.MAXIMUM_QUALITY:
        priced.sort(
            key=lambda item: (
                -item[0].quality_rank,
                item[1],
                item[0].provider.value,
                item[0].model,
                item[0].sequence,
            )
        )
    else:
        priced.sort(
            key=lambda item: (
                item[1],
                -item[0].quality_rank,
                item[0].provider.value,
                item[0].model,
                item[0].sequence,
            )
        )

    for candidate, estimated in priced:
        if _budget_allows(
            budget,
            tokens=request.estimate.input_tokens + request.estimate.output_tokens,
            micros=estimated,
        ):
            return ModelSelection(
                provider=candidate.provider,
                model=candidate.model,
                estimated_micros=estimated,
                catalog_sequence=catalog.sequence,
                homologated=True,
                mode=request.mode,
            )

    raise SelectionError("orçamento ou capacidade insuficiente para os modelos autorizados")


def validate_provider_response(
    selection: ModelSelection, response: ProviderResponseIdentity
) -> None:
    """Recusa resposta vazia ou de provedor/modelo diferente do pedido."""

    if (
        not selection.homologated
        or not selection.model
        or response.provider is not selection.provider
        or response.model != selection.model
    ):
        raise SelectionError("resposta do provedor diverge do modelo solicitado")


def budget_thresholds(snapshot: BudgetSnapshot, *, tokens: int, micros: int) -> Mapping[str, int]:
    """Retorna os percentuais projetados de tokens e custo por dimensão."""

    if type(tokens) is not int or type(micros) is not int or tokens < 0 or micros < 0:
        raise SelectionError("consumo inválido")
    result: dict[str, int] = {}
    for name, (limit, usage) in (
        ("action", snapshot.action),
        ("case", snapshot.case),
        ("person", snapshot.person),
        ("company", snapshot.company),
    ):
        result[f"{name}_tokens_percent"] = (
            (usage.tokens + tokens) * 100 + limit.max_tokens - 1
        ) // limit.max_tokens
        result[f"{name}_micros_percent"] = (
            (usage.micros + micros) * 100 + limit.max_micros - 1
        ) // limit.max_micros
    return result


__all__: Final = [
    "BudgetLimit",
    "BudgetSnapshot",
    "BudgetUsage",
    "ModelCandidate",
    "ModelSelection",
    "ModelSelectionCatalog",
    "ProviderAuthorization",
    "ProviderResponseIdentity",
    "SelectionError",
    "SelectionMode",
    "SelectionRequest",
    "TaskKind",
    "TokenEstimate",
    "budget_thresholds",
    "select_model",
    "validate_provider_response",
]
