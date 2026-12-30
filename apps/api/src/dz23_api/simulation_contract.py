"""Contrato determinístico da fundação de simulação do Tribunal Virtual.

Esta camada não chama provedores, não expõe rota e não escreve no banco. Ela é a
fronteira que as camadas de persistência e aplicação deverão usar quando a
simulação for ligada em uma fatia posterior.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from enum import StrEnum

CONTRACT_VERSION = "v1"
SIMULATION_SCHEMA = "simulacao"
MAX_ALLOWED_ROUNDS = 100
MAX_ALLOWED_TOKENS = 2_000_000


class SimulationState(StrEnum):
    PREPARADA = "preparada"
    BLOQUEADA = "bloqueada"
    EM_FASE = "em_fase"
    AGUARDANDO_ADVOGADO = "aguardando_advogado"
    PAUSADA = "pausada"
    EM_REVISAO = "em_revisao"
    CONCLUIDA = "concluida"
    CANCELADA = "cancelada"


class SimulationCommand(StrEnum):
    START = "start"
    REQUEST_HUMAN = "request_human"
    PROVIDE_HUMAN = "provide_human"
    PAUSE = "pause"
    RESUME = "resume"
    RECORD_ROUND = "record_round"
    INCREASE_BUDGET = "increase_budget"
    BEGIN_REVIEW = "begin_review"
    COMPLETE_REVIEW = "complete_review"
    CANCEL = "cancel"


class SimulationContractError(ValueError):
    """Erro fechado para uma transição ou entrada que a máquina recusa."""


TERMINAL_STATES = frozenset({SimulationState.CONCLUIDA, SimulationState.CANCELADA})


@dataclass(frozen=True, slots=True)
class SimulationSession:
    """Estado mínimo, serializável e versionado de uma sessão sintética."""

    session_id: str
    contract_version: str = CONTRACT_VERSION
    state: SimulationState = SimulationState.PREPARADA
    rounds_used: int = 0
    tokens_used: int = 0
    max_rounds: int = 3
    max_tokens: int = 200_000
    pause_reason: str | None = None
    human_intervention_required: bool = False
    last_command_id: str | None = None

    def __post_init__(self) -> None:
        if not self.session_id.strip():
            raise SimulationContractError("session_id_obrigatorio")
        if self.contract_version != CONTRACT_VERSION:
            raise SimulationContractError("versao_contrato_nao_suportada")
        if not 1 <= self.max_rounds <= MAX_ALLOWED_ROUNDS:
            raise SimulationContractError("limite_rodadas_invalido")
        if not 1 <= self.max_tokens <= MAX_ALLOWED_TOKENS:
            raise SimulationContractError("limite_tokens_invalido")
        if self.rounds_used < 0 or self.tokens_used < 0:
            raise SimulationContractError("consumo_negativo")
        if self.rounds_used > self.max_rounds or self.tokens_used > self.max_tokens:
            raise SimulationContractError("consumo_acima_do_teto")

    def dispatch(
        self,
        command: SimulationCommand,
        *,
        command_id: str,
        human_actor_id: str | None = None,
        tokens: int = 0,
        rounds: int = 1,
        max_rounds: int | None = None,
        max_tokens: int | None = None,
    ) -> SimulationSession:
        """Aplica uma transição sem efeitos colaterais.

        ``command_id`` é a chave de idempotência. Repetir um comando já aplicado
        devolve exatamente o mesmo estado, inclusive para estados terminais.
        """

        if not command_id.strip():
            raise SimulationContractError("command_id_obrigatorio")
        if command_id == self.last_command_id:
            return self
        if self.state in TERMINAL_STATES:
            raise SimulationContractError("sessao_terminal")
        if tokens < 0 or rounds < 0:
            raise SimulationContractError("consumo_negativo")

        updated = self._apply(
            command,
            human_actor_id=human_actor_id,
            tokens=tokens,
            rounds=rounds,
            max_rounds=max_rounds,
            max_tokens=max_tokens,
        )
        return replace(updated, last_command_id=command_id)

    def _apply(
        self,
        command: SimulationCommand,
        *,
        human_actor_id: str | None,
        tokens: int,
        rounds: int,
        max_rounds: int | None,
        max_tokens: int | None,
    ) -> SimulationSession:
        state = self.state
        if command is SimulationCommand.START:
            self._require_state(SimulationState.PREPARADA, command)
            return replace(self, state=SimulationState.EM_FASE)

        if command is SimulationCommand.REQUEST_HUMAN:
            self._require_state(SimulationState.EM_FASE, command)
            return replace(
                self,
                state=SimulationState.AGUARDANDO_ADVOGADO,
                human_intervention_required=True,
            )

        if command is SimulationCommand.PROVIDE_HUMAN:
            self._require_state(SimulationState.AGUARDANDO_ADVOGADO, command)
            self._require_human(human_actor_id)
            return replace(
                self,
                state=SimulationState.EM_FASE,
                human_intervention_required=False,
            )

        if command is SimulationCommand.PAUSE:
            if state not in {SimulationState.EM_FASE, SimulationState.AGUARDANDO_ADVOGADO}:
                raise SimulationContractError("transicao_nao_permitida")
            return replace(self, state=SimulationState.PAUSADA, pause_reason="solicitada")

        if command is SimulationCommand.RESUME:
            self._require_state(SimulationState.PAUSADA, command)
            if self.pause_reason == "teto_atingido":
                raise SimulationContractError("teto_atingido")
            return replace(self, state=SimulationState.EM_FASE, pause_reason=None)

        if command is SimulationCommand.RECORD_ROUND:
            self._require_state(SimulationState.EM_FASE, command)
            if rounds < 1:
                raise SimulationContractError("rodada_obrigatoria")
            if (
                self.rounds_used + rounds > self.max_rounds
                or self.tokens_used + tokens > self.max_tokens
            ):
                return replace(self, state=SimulationState.PAUSADA, pause_reason="teto_atingido")
            return replace(
                self,
                rounds_used=self.rounds_used + rounds,
                tokens_used=self.tokens_used + tokens,
            )

        if command is SimulationCommand.INCREASE_BUDGET:
            self._require_state(SimulationState.PAUSADA, command)
            self._require_human(human_actor_id)
            if self.pause_reason != "teto_atingido":
                raise SimulationContractError("teto_nao_atingido")
            if max_rounds is None or max_tokens is None:
                raise SimulationContractError("novo_teto_obrigatorio")
            if not self.max_rounds < max_rounds <= MAX_ALLOWED_ROUNDS:
                raise SimulationContractError("novo_teto_rodadas_invalido")
            if not self.max_tokens < max_tokens <= MAX_ALLOWED_TOKENS:
                raise SimulationContractError("novo_teto_tokens_invalido")
            return replace(
                self, max_rounds=max_rounds, max_tokens=max_tokens, pause_reason="solicitada"
            )

        if command is SimulationCommand.BEGIN_REVIEW:
            self._require_state(SimulationState.EM_FASE, command)
            return replace(self, state=SimulationState.EM_REVISAO)

        if command is SimulationCommand.COMPLETE_REVIEW:
            self._require_state(SimulationState.EM_REVISAO, command)
            self._require_human(human_actor_id)
            return replace(self, state=SimulationState.CONCLUIDA, human_intervention_required=False)

        if command is SimulationCommand.CANCEL:
            return replace(self, state=SimulationState.CANCELADA, human_intervention_required=False)

        raise SimulationContractError("comando_nao_suportado")

    @staticmethod
    def _require_human(human_actor_id: str | None) -> None:
        if not human_actor_id or not human_actor_id.strip():
            raise SimulationContractError("intervencao_humana_obrigatoria")

    def _require_state(self, expected: SimulationState, command: SimulationCommand) -> None:
        if self.state is not expected:
            raise SimulationContractError(f"{command.value}_nao_permitido")


_ALLOWED_SIMULATION_TABLES = frozenset({"sessoes", "eventos", "achados"})


def assert_simulation_write_target(schema: str, table: str) -> None:
    """Recusa qualquer alvo que possa tocar o domínio real.

    A persistência futura deve chamar esta guarda antes de montar uma operação
    SQL. A permissão de PostgreSQL continua sendo a segunda barreira.
    """

    if schema != SIMULATION_SCHEMA or table not in _ALLOWED_SIMULATION_TABLES:
        raise SimulationContractError("escrita_fora_do_schema_simulacao")
