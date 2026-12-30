"""Contratos determinísticos da AP-53: ângulos, pedidos e força.

Esta fatia é deliberadamente pura: não chama modelo, não consulta fonte, não
cria rota e não grava dados. Os valores aceitos são contratos sintéticos para
as camadas futuras. Qualquer texto produzido por IA precisa ser convertido
para estes tipos por uma camada posterior, com a conferência humana exigida
pelo produto.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum
from typing import Final

CONTRACT_VERSION: Final = "ap53-strategy-v1"


class StrategyContractError(ValueError):
    """Entrada inválida para um contrato determinístico da AP-53."""


class Angle(StrEnum):
    ADVOGADO_CLIENTE = "advogado_cliente"
    PARTE_CONTRARIA = "parte_contraria"
    ACUSACAO_SIMULADA = "acusacao_simulada"
    JUIZ_SIMULADO = "juiz_simulado"
    AUDITOR_TECNICO = "auditor_tecnico"
    CLIENTE_VITIMA = "cliente_vitima"


class EvidenceState(StrEnum):
    DOCUMENTADO = "documentado"
    INFERIDO = "inferido"
    CONTRADITORIO = "contraditorio"
    ALEGADO = "alegado"
    AUSENTE = "ausente"


class CitationState(StrEnum):
    CONFIRMADA = "confirmada"
    SUBSTITUIVEL = "substituivel"
    NAO_CONFIRMADA = "nao_confirmada"
    INDISPONIVEL = "indisponivel"
    NAO_VERIFICADA = "nao_verificada"
    BLOQUEADA = "bloqueada"


class GroundState(StrEnum):
    CONFIRMADA = "confirmada"
    SUBSTITUIVEL = "substituivel"
    NAO_CONFIRMADA = "nao_confirmada"
    INDISPONIVEL = "indisponivel"
    NAO_VERIFICADA = "nao_verificada"
    BLOQUEADA = "bloqueada"


class PrecedentDisposition(StrEnum):
    APLICAVEL = "aplicavel"
    NAO_APLICAVEL = "nao_aplicavel"
    DISTINGUIDO = "distinguido"


class StrengthLevel(StrEnum):
    NAO_AVALIAVEL = "nao_avaliavel"
    FRACA = "fraca"
    MEDIA = "media"
    FORTE = "forte"


@dataclass(frozen=True, slots=True)
class AngleView:
    """Resultado rotulado de uma visão sintética por ângulo."""

    angle: Angle
    label: str
    points: tuple[str, ...]
    sources: tuple[str, ...]
    contract_version: str = CONTRACT_VERSION

    def __post_init__(self) -> None:
        if self.contract_version != CONTRACT_VERSION:
            raise StrategyContractError("versao_contrato_nao_suportada")
        if not self.label.strip() or not self.points:
            raise StrategyContractError("visao_sem_rotulo_ou_pontos")
        if self.angle in {Angle.ACUSACAO_SIMULADA, Angle.JUIZ_SIMULADO}:
            if "simulad" not in self.label.casefold():
                raise StrategyContractError("visao_simulada_sem_rotulo")


@dataclass(frozen=True, slots=True)
class Evidence:
    evidence_id: str
    state: EvidenceState
    page_ref: str
    synthetic: bool = True

    def __post_init__(self) -> None:
        _required(self.evidence_id, "evidence_id")
        _required(self.page_ref, "page_ref")
        if not self.synthetic:
            raise StrategyContractError("somente_dados_sinteticos")


@dataclass(frozen=True, slots=True)
class Requirement:
    requirement_id: str
    essential: bool
    evidence_states: tuple[EvidenceState, ...]

    def __post_init__(self) -> None:
        _required(self.requirement_id, "requirement_id")
        if not self.evidence_states:
            raise StrategyContractError("estado_de_prova_obrigatorio")


@dataclass(frozen=True, slots=True)
class LegalGround:
    ground_id: str
    state: GroundState
    alternative_group: str | None = None

    def __post_init__(self) -> None:
        _required(self.ground_id, "ground_id")
        if self.alternative_group is not None:
            _required(self.alternative_group, "alternative_group")


@dataclass(frozen=True, slots=True)
class ContraryPrecedent:
    precedent_id: str
    disposition: PrecedentDisposition = PrecedentDisposition.APLICAVEL
    complete: bool = True
    attorney_verified: bool = False

    def __post_init__(self) -> None:
        _required(self.precedent_id, "precedent_id")
        if self.disposition is not PrecedentDisposition.APLICAVEL and not self.attorney_verified:
            raise StrategyContractError("distincao_precedente_exige_advogado")


@dataclass(frozen=True, slots=True)
class LegalRequest:
    request_id: str
    title: str
    kind: str
    evidence_ids: tuple[str, ...]
    citation_ids: tuple[str, ...]
    grounds: tuple[LegalGround, ...]
    angle_views: tuple[AngleView, ...]
    contract_version: str = CONTRACT_VERSION

    def __post_init__(self) -> None:
        _required(self.request_id, "request_id")
        _required(self.title, "title")
        _required(self.kind, "kind")
        if self.contract_version != CONTRACT_VERSION:
            raise StrategyContractError("versao_contrato_nao_suportada")
        if not self.evidence_ids:
            raise StrategyContractError("pedido_sem_prova")
        if not self.citation_ids:
            raise StrategyContractError("pedido_sem_citacao")
        if not self.grounds:
            raise StrategyContractError("pedido_sem_fundamento")


@dataclass(frozen=True, slots=True)
class StrengthAssessment:
    request_id: str
    level: StrengthLevel
    rule_version: str
    factors: tuple[str, ...]
    missing: tuple[str, ...]

    def __post_init__(self) -> None:
        _required(self.request_id, "request_id")
        if self.rule_version != CONTRACT_VERSION:
            raise StrategyContractError("versao_regra_nao_suportada")
        if any("%" in value for value in (*self.factors, *self.missing)):
            raise StrategyContractError("percentual_proibido")


def build_request(
    *,
    request_id: str,
    title: str,
    kind: str,
    evidence_ids: tuple[str, ...],
    citation_ids: tuple[str, ...],
    grounds: tuple[LegalGround, ...],
    angle_views: tuple[AngleView, ...],
) -> LegalRequest:
    """Constrói um pedido sintético somente com suporte mínimo rastreável."""

    return LegalRequest(
        request_id=request_id,
        title=title,
        kind=kind,
        evidence_ids=evidence_ids,
        citation_ids=citation_ids,
        grounds=grounds,
        angle_views=angle_views,
    )


def reduce_ground_state(grounds: tuple[LegalGround, ...]) -> GroundState:
    """Reduz fundamentos conforme a ordem explícita do Plano Mestre."""

    if not grounds:
        raise StrategyContractError("fundamento_obrigatorio")
    groups: dict[str | None, list[GroundState]] = {}
    for ground in grounds:
        groups.setdefault(ground.alternative_group, []).append(ground.state)
    states: list[GroundState] = []
    for group, values in groups.items():
        states.append(_best(values) if group is not None else _worst(values))
    return _worst(states)


def assess_strength(
    request: LegalRequest,
    *,
    requirements: tuple[Requirement, ...],
    citations: tuple[CitationState, ...],
    contrary_precedents: tuple[ContraryPrecedent, ...],
    contrary_search_registered: bool,
) -> StrengthAssessment:
    """Calcula a força sem modelo, percentual, chance ou previsão.

    A ordem é a da tabela RQ-72a: não avaliável, fraca, média e forte.
    """

    if not requirements:
        return _assessment(request, StrengthLevel.NAO_AVALIAVEL, "lista_de_requisitos_ausente")
    if any(
        c
        in {
            CitationState.NAO_CONFIRMADA,
            CitationState.INDISPONIVEL,
            CitationState.NAO_VERIFICADA,
            CitationState.BLOQUEADA,
        }
        for c in citations
    ):
        return _assessment(request, StrengthLevel.NAO_AVALIAVEL, "fundamento_nao_verificado")
    ground_state = reduce_ground_state(request.grounds)
    if ground_state in {
        GroundState.NAO_CONFIRMADA,
        GroundState.INDISPONIVEL,
        GroundState.NAO_VERIFICADA,
        GroundState.BLOQUEADA,
    }:
        return _assessment(request, StrengthLevel.NAO_AVALIAVEL, "fundamento_nao_verificado")

    essential_without_proof = [
        item.requirement_id
        for item in requirements
        if item.essential
        and any(
            state in {EvidenceState.AUSENTE, EvidenceState.ALEGADO}
            for state in item.evidence_states
        )
    ]
    if essential_without_proof:
        return _assessment(
            request,
            StrengthLevel.FRACA,
            "requisito_essencial_sem_prova",
            missing=tuple(essential_without_proof),
        )
    applicable_contrary = [
        item
        for item in contrary_precedents
        if item.complete and item.disposition is PrecedentDisposition.APLICAVEL
    ]
    if applicable_contrary:
        return _assessment(request, StrengthLevel.FRACA, "precedente_contrario_aplicavel")

    contradictory = [
        item.requirement_id
        for item in requirements
        if any(
            state in {EvidenceState.CONTRADITORIO, EvidenceState.INFERIDO}
            for state in item.evidence_states
        )
    ]
    if contradictory or ground_state is GroundState.SUBSTITUIVEL:
        return _assessment(
            request,
            StrengthLevel.MEDIA,
            "prova_contraditoria_ou_vinculo_provisorio",
            missing=tuple(contradictory),
        )
    if any(item.disposition is PrecedentDisposition.DISTINGUIDO for item in contrary_precedents):
        return _assessment(request, StrengthLevel.MEDIA, "precedente_distinguido")
    if not contrary_search_registered:
        return _assessment(request, StrengthLevel.MEDIA, "busca_de_precedente_nao_registrada")
    return _assessment(request, StrengthLevel.FORTE, "requisitos_e_fundamento_conferidos")


def _assessment(
    request: LegalRequest,
    level: StrengthLevel,
    factor: str,
    *,
    missing: tuple[str, ...] = (),
) -> StrengthAssessment:
    return StrengthAssessment(
        request_id=request.request_id,
        level=level,
        rule_version=CONTRACT_VERSION,
        factors=(factor,),
        missing=missing,
    )


def _best(states: list[GroundState]) -> GroundState:
    order = [
        GroundState.BLOQUEADA,
        GroundState.INDISPONIVEL,
        GroundState.NAO_CONFIRMADA,
        GroundState.SUBSTITUIVEL,
        GroundState.CONFIRMADA,
    ]
    return max(states, key=order.index)


def _worst(states: list[GroundState]) -> GroundState:
    order = [
        GroundState.CONFIRMADA,
        GroundState.SUBSTITUIVEL,
        GroundState.NAO_CONFIRMADA,
        GroundState.INDISPONIVEL,
        GroundState.NAO_VERIFICADA,
        GroundState.BLOQUEADA,
    ]
    return max(states, key=order.index)


def _required(value: str, field: str) -> None:
    if not value.strip():
        raise StrategyContractError(f"{field}_obrigatorio")
