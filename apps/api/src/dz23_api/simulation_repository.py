"""Persistência interna e fail-closed das sessões do Tribunal Virtual.

Este módulo não registra rotas nem escolhe uma URL de banco. A aplicação deve
injetar um ``SimulationConnectionProvider`` configurado pelo ambiente para a
role dedicada ``dz23_simulacao_app``. Sem esse provedor, nenhuma operação de
escrita é iniciada.
"""

from __future__ import annotations

from collections.abc import Iterator, Sequence
from contextlib import AbstractContextManager, contextmanager
from typing import Any, Protocol, cast
from uuid import UUID, uuid4

from .simulation_contract import (
    SIMULATION_SCHEMA,
    SimulationCommand,
    SimulationContractError,
    SimulationSession,
    SimulationState,
    assert_simulation_write_target,
)

SIMULATION_ROLE = "dz23_simulacao_app"


class SimulationRepositoryError(RuntimeError):
    """Erro fechado da fronteira de persistência da simulação."""


class SimulationConnectionUnavailable(SimulationRepositoryError):
    """Nenhuma conexão dedicada foi configurada."""


class SimulationConnectionRejected(SimulationRepositoryError):
    """A conexão não provou a role/schema dedicados."""


class SimulationSessionNotFound(SimulationRepositoryError):
    """A sessão não existe no tenant autenticado."""


class SimulationCursor(Protocol):
    def fetchone(self) -> Sequence[Any] | None: ...


class SimulationConnection(Protocol):
    def execute(self, query: str, params: Sequence[object] = ()) -> SimulationCursor: ...

    def transaction(self) -> AbstractContextManager[None]: ...


class SimulationConnectionProvider(Protocol):
    """Contrato explícito para uma conexão já configurada com role dedicada.

    A implementação concreta pertence ao ambiente de execução. Ela não deve
    reutilizar o ``get_connection`` genérico da API nem aceitar credenciais do
    pedido do usuário.
    """

    role_name: str
    schema_name: str

    def connect(self) -> AbstractContextManager[SimulationConnection]: ...


class UnavailableSimulationConnectionProvider:
    """Provedor padrão que falha antes de tocar o banco."""

    role_name = SIMULATION_ROLE
    schema_name = SIMULATION_SCHEMA

    def connect(self) -> AbstractContextManager[SimulationConnection]:
        raise SimulationConnectionUnavailable("conexao_simulacao_nao_configurada")


_SESSION_COLUMNS = (
    "id",
    "contract_version",
    "state",
    "rounds_used",
    "tokens_used",
    "max_rounds",
    "max_tokens",
    "pause_reason",
    "human_intervention_required",
    "last_command_id",
)


class SimulationSessionRepository:
    """Repositório sem efeitos fora do schema ``simulacao``."""

    def __init__(self, provider: SimulationConnectionProvider | None) -> None:
        self._provider = provider or UnavailableSimulationConnectionProvider()
        if self._provider.role_name != SIMULATION_ROLE:
            raise SimulationConnectionRejected("role_simulacao_nao_dedicada")
        if self._provider.schema_name != SIMULATION_SCHEMA:
            raise SimulationConnectionRejected("schema_simulacao_invalido")
        assert_simulation_write_target(SIMULATION_SCHEMA, "sessoes")
        assert_simulation_write_target(SIMULATION_SCHEMA, "eventos")

    def create(self, *, tenant_id: UUID, session: SimulationSession) -> SimulationSession:
        """Cria uma sessão preparada no tenant autenticado."""

        session_id = _as_uuid(session.session_id)
        with self._connection() as connection:
            with connection.transaction():
                self._set_tenant(connection, tenant_id)
                row = connection.execute(
                    """
                    INSERT INTO simulacao.sessoes
                        (id, tenant_id, contract_version, state, rounds_used,
                         tokens_used, max_rounds, max_tokens, pause_reason,
                         human_intervention_required, last_command_id)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    RETURNING id, contract_version, state, rounds_used,
                              tokens_used, max_rounds, max_tokens, pause_reason,
                              human_intervention_required, last_command_id
                    """,
                    (
                        session_id,
                        tenant_id,
                        session.contract_version,
                        session.state.value,
                        session.rounds_used,
                        session.tokens_used,
                        session.max_rounds,
                        session.max_tokens,
                        session.pause_reason,
                        session.human_intervention_required,
                        session.last_command_id,
                    ),
                ).fetchone()
        if row is None:
            raise SimulationRepositoryError("sessao_nao_criada")
        return _session_from_row(row)

    def get(self, *, tenant_id: UUID, session_id: UUID) -> SimulationSession | None:
        """Lê uma sessão; outro tenant é indistinguível de inexistente."""

        with self._connection() as connection:
            with connection.transaction():
                self._set_tenant(connection, tenant_id)
                row = connection.execute(
                    """
                    SELECT id, contract_version, state, rounds_used, tokens_used,
                           max_rounds, max_tokens, pause_reason,
                           human_intervention_required, last_command_id
                    FROM simulacao.sessoes
                    WHERE tenant_id = %s AND id = %s
                    """,
                    (tenant_id, session_id),
                ).fetchone()
        return None if row is None else _session_from_row(row)

    def dispatch(
        self,
        *,
        tenant_id: UUID,
        session_id: UUID,
        command: SimulationCommand,
        command_id: str,
        actor_id: str,
        human_actor_id: str | None = None,
        tokens: int = 0,
        rounds: int = 1,
        max_rounds: int | None = None,
        max_tokens: int | None = None,
    ) -> SimulationSession:
        """Transiciona e registra uma sessão em uma única transação."""

        if not actor_id.strip():
            raise SimulationRepositoryError("actor_id_obrigatorio")
        with self._connection() as connection:
            with connection.transaction():
                self._set_tenant(connection, tenant_id)
                row = connection.execute(
                    """
                    SELECT id, contract_version, state, rounds_used, tokens_used,
                           max_rounds, max_tokens, pause_reason,
                           human_intervention_required, last_command_id
                    FROM simulacao.sessoes
                    WHERE tenant_id = %s AND id = %s
                    FOR UPDATE
                    """,
                    (tenant_id, session_id),
                ).fetchone()
                if row is None:
                    raise SimulationSessionNotFound("sessao_nao_encontrada")
                current = _session_from_row(row)
                if current.last_command_id == command_id:
                    return current
                historical = connection.execute(
                    """
                    SELECT 1 FROM simulacao.eventos
                    WHERE tenant_id = %s AND session_id = %s AND command_id = %s
                    """,
                    (tenant_id, session_id, command_id),
                ).fetchone()
                if historical is not None:
                    raise SimulationRepositoryError("command_id_ja_aplicado")
                try:
                    updated = current.dispatch(
                        command,
                        command_id=command_id,
                        human_actor_id=human_actor_id,
                        tokens=tokens,
                        rounds=rounds,
                        max_rounds=max_rounds,
                        max_tokens=max_tokens,
                    )
                except SimulationContractError:
                    raise
                connection.execute(
                    """
                    UPDATE simulacao.sessoes
                    SET state = %s, rounds_used = %s, tokens_used = %s,
                        max_rounds = %s, max_tokens = %s, pause_reason = %s,
                        human_intervention_required = %s, last_command_id = %s,
                        updated_at = now()
                    WHERE tenant_id = %s AND id = %s
                    """,
                    (
                        updated.state.value,
                        updated.rounds_used,
                        updated.tokens_used,
                        updated.max_rounds,
                        updated.max_tokens,
                        updated.pause_reason,
                        updated.human_intervention_required,
                        updated.last_command_id,
                        tenant_id,
                        session_id,
                    ),
                )
                connection.execute(
                    """
                    INSERT INTO simulacao.eventos
                        (id, tenant_id, session_id, command_id, command,
                         from_state, to_state, actor_id)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        uuid4(),
                        tenant_id,
                        session_id,
                        command_id,
                        command.value,
                        current.state.value,
                        updated.state.value,
                        actor_id,
                    ),
                )
        return updated

    @contextmanager
    def _connection(self) -> Iterator[SimulationConnection]:
        try:
            with self._provider.connect() as connection:
                identity = connection.execute(
                    """
                    SELECT current_user,
                           has_schema_privilege(current_user, %s, 'USAGE')
                    """,
                    (SIMULATION_SCHEMA,),
                ).fetchone()
                if identity is None or tuple(identity) != (SIMULATION_ROLE, True):
                    raise SimulationConnectionRejected("identidade_da_conexao_rejeitada")
                yield connection
        except (SimulationRepositoryError, SimulationContractError):
            raise
        except Exception as exc:  # pragma: no cover - provider boundary
            raise SimulationConnectionUnavailable("conexao_simulacao_indisponivel") from exc

    @staticmethod
    def _set_tenant(connection: SimulationConnection, tenant_id: UUID) -> None:
        connection.execute(
            "SELECT set_config('app.tenant_id', %s, true)",
            (str(tenant_id),),
        )


def _as_uuid(value: str | UUID) -> UUID:
    try:
        return value if isinstance(value, UUID) else UUID(value)
    except (ValueError, AttributeError) as exc:
        raise SimulationRepositoryError("session_id_invalido") from exc


def _session_from_row(row: Sequence[Any]) -> SimulationSession:
    if len(row) != len(_SESSION_COLUMNS):
        raise SimulationRepositoryError("linha_sessao_invalida")
    return SimulationSession(
        session_id=str(cast(UUID, row[0])),
        contract_version=str(row[1]),
        state=SimulationState(str(row[2])),
        rounds_used=int(row[3]),
        tokens_used=int(row[4]),
        max_rounds=int(row[5]),
        max_tokens=int(row[6]),
        pause_reason=None if row[7] is None else str(row[7]),
        human_intervention_required=bool(row[8]),
        last_command_id=None if row[9] is None else str(row[9]),
    )
