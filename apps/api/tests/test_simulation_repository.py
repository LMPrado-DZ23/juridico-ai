from __future__ import annotations

from contextlib import contextmanager
from uuid import UUID, uuid4

import pytest

from dz23_api.simulation_contract import (
    SimulationCommand,
    SimulationContractError,
    SimulationSession,
    SimulationState,
    assert_simulation_write_target,
)
from dz23_api.simulation_repository import (
    SIMULATION_ROLE,
    SimulationConnectionRejected,
    SimulationRepositoryError,
    SimulationSessionNotFound,
    SimulationSessionRepository,
    UnavailableSimulationConnectionProvider,
)

TENANT_A = UUID("00000000-0000-0000-0000-00000000000a")
TENANT_B = UUID("00000000-0000-0000-0000-00000000000b")


def _row(session: SimulationSession) -> tuple[object, ...]:
    return (
        UUID(session.session_id),
        session.contract_version,
        session.state.value,
        session.rounds_used,
        session.tokens_used,
        session.max_rounds,
        session.max_tokens,
        session.pause_reason,
        session.human_intervention_required,
        session.last_command_id,
    )


class FakeCursor:
    def __init__(self, row: tuple[object, ...] | None) -> None:
        self._row = row

    def fetchone(self) -> tuple[object, ...] | None:
        return self._row


class FakeConnection:
    def __init__(self) -> None:
        self.rows: dict[tuple[UUID, UUID], SimulationSession] = {}
        self.events: set[tuple[UUID, UUID, str]] = set()
        self.executed: list[tuple[str, tuple[object, ...]]] = []
        self.writes = 0

    @contextmanager
    def transaction(self):
        yield None

    def execute(self, query: str, params=()):
        params = tuple(params)
        self.executed.append((query, params))
        if "current_user" in query and "has_schema_privilege" in query:
            return FakeCursor((SIMULATION_ROLE, True))
        if "set_config" in query:
            return FakeCursor((str(params[0]),))
        if query.lstrip().startswith("SELECT 1 FROM simulacao.eventos"):
            tenant, session_id, command_id = params
            return FakeCursor((1,) if (tenant, session_id, command_id) in self.events else None)
        if query.lstrip().startswith("SELECT id, contract_version"):
            tenant, session_id = params
            session = self.rows.get((tenant, session_id))
            return FakeCursor(None if session is None else _row(session))
        if query.lstrip().startswith("INSERT INTO simulacao.sessoes"):
            (
                session_id,
                tenant,
                version,
                state,
                rounds,
                tokens,
                max_rounds,
                max_tokens,
                reason,
                required,
                last,
            ) = params
            session = SimulationSession(
                session_id=str(session_id),
                contract_version=str(version),
                state=SimulationState(str(state)),
                rounds_used=int(rounds),
                tokens_used=int(tokens),
                max_rounds=int(max_rounds),
                max_tokens=int(max_tokens),
                pause_reason=reason,
                human_intervention_required=bool(required),
                last_command_id=last,
            )
            self.rows[(tenant, session_id)] = session
            self.writes += 1
            return FakeCursor(_row(session))
        if query.lstrip().startswith("UPDATE simulacao.sessoes"):
            (
                state,
                rounds,
                tokens,
                max_rounds,
                max_tokens,
                reason,
                required,
                last,
                tenant,
                session_id,
            ) = params
            current = self.rows[(tenant, session_id)]
            self.rows[(tenant, session_id)] = SimulationSession(
                session_id=current.session_id,
                contract_version=current.contract_version,
                state=SimulationState(str(state)),
                rounds_used=int(rounds),
                tokens_used=int(tokens),
                max_rounds=int(max_rounds),
                max_tokens=int(max_tokens),
                pause_reason=reason,
                human_intervention_required=bool(required),
                last_command_id=last,
            )
            self.writes += 1
            return FakeCursor(None)
        if query.lstrip().startswith("INSERT INTO simulacao.eventos"):
            _, tenant, session_id, command_id, *_ = params
            self.events.add((tenant, session_id, command_id))
            self.writes += 1
            return FakeCursor(None)
        raise AssertionError(f"SQL inesperado: {query}")


class Provider:
    role_name = SIMULATION_ROLE
    schema_name = "simulacao"

    def __init__(self, connection: FakeConnection) -> None:
        self.connection = connection

    @contextmanager
    def connect(self):
        yield self.connection


class WrongRuntimeIdentityConnection(FakeConnection):
    def execute(self, query: str, params=()):
        if "current_user" in query and "has_schema_privilege" in query:
            self.executed.append((query, tuple(params)))
            return FakeCursor(("postgres", True))
        return super().execute(query, params)


def _repo() -> tuple[SimulationSessionRepository, FakeConnection]:
    connection = FakeConnection()
    return SimulationSessionRepository(Provider(connection)), connection


def _session() -> SimulationSession:
    return SimulationSession(session_id=str(uuid4()))


def test_missing_provider_fails_closed_before_any_write():
    repository = SimulationSessionRepository(None)
    with pytest.raises(SimulationRepositoryError, match="conexao_simulacao_nao_configurada"):
        repository.create(tenant_id=TENANT_A, session=_session())


def test_provider_must_declare_dedicated_role_and_schema():
    class WrongProvider:
        role_name = "postgres"
        schema_name = "public"

    with pytest.raises(SimulationConnectionRejected):
        SimulationSessionRepository(WrongProvider())


def test_runtime_connection_identity_is_revalidated_before_write():
    connection = WrongRuntimeIdentityConnection()
    repository = SimulationSessionRepository(Provider(connection))
    with pytest.raises(SimulationConnectionRejected, match="identidade_da_conexao_rejeitada"):
        repository.create(tenant_id=TENANT_A, session=_session())
    assert connection.writes == 0


def test_create_and_get_are_scoped_to_tenant():
    repository, connection = _repo()
    session = _session()
    repository.create(tenant_id=TENANT_A, session=session)
    assert repository.get(tenant_id=TENANT_A, session_id=UUID(session.session_id)) == session
    assert repository.get(tenant_id=TENANT_B, session_id=UUID(session.session_id)) is None
    assert all(
        "simulacao.sessoes" in query or "set_config" in query or "has_schema_privilege" in query
        for query, _ in connection.executed
    )


def test_dispatch_records_transition_and_repeated_command_is_idempotent():
    repository, connection = _repo()
    session = _session()
    repository.create(tenant_id=TENANT_A, session=session)
    first = repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.START,
        command_id="cmd-1",
        actor_id="advogado-a",
    )
    writes_after_first = connection.writes
    second = repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.START,
        command_id="cmd-1",
        actor_id="advogado-a",
    )
    assert first == second
    assert connection.writes == writes_after_first


def test_historical_command_id_is_not_reapplied():
    repository, _ = _repo()
    session = _session()
    repository.create(tenant_id=TENANT_A, session=session)
    repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.START,
        command_id="one",
        actor_id="a",
    )
    repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.PAUSE,
        command_id="two",
        actor_id="a",
    )
    with pytest.raises(SimulationRepositoryError, match="command_id_ja_aplicado"):
        repository.dispatch(
            tenant_id=TENANT_A,
            session_id=UUID(session.session_id),
            command=SimulationCommand.START,
            command_id="one",
            actor_id="a",
        )


def test_terminal_state_rejects_transition_and_pause_resume_work():
    repository, _ = _repo()
    session = _session()
    repository.create(tenant_id=TENANT_A, session=session)
    repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.START,
        command_id="start",
        actor_id="a",
    )
    paused = repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.PAUSE,
        command_id="pause",
        actor_id="a",
    )
    assert paused.state is SimulationState.PAUSADA
    resumed = repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.RESUME,
        command_id="resume",
        actor_id="a",
    )
    assert resumed.state is SimulationState.EM_FASE
    repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.BEGIN_REVIEW,
        command_id="review",
        actor_id="a",
    )
    repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.COMPLETE_REVIEW,
        command_id="complete",
        actor_id="a",
        human_actor_id="lawyer",
    )
    with pytest.raises(SimulationContractError, match="sessao_terminal"):
        repository.dispatch(
            tenant_id=TENANT_A,
            session_id=UUID(session.session_id),
            command=SimulationCommand.CANCEL,
            command_id="cancel",
            actor_id="a",
        )


def test_limits_pause_without_consuming_excess_and_budget_requires_human():
    repository, _ = _repo()
    session = SimulationSession(session_id=str(uuid4()), max_rounds=1, max_tokens=10)
    repository.create(tenant_id=TENANT_A, session=session)
    repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.START,
        command_id="start",
        actor_id="a",
    )
    paused = repository.dispatch(
        tenant_id=TENANT_A,
        session_id=UUID(session.session_id),
        command=SimulationCommand.RECORD_ROUND,
        command_id="round",
        actor_id="a",
        tokens=11,
    )
    assert paused.state is SimulationState.PAUSADA
    assert paused.rounds_used == 0 and paused.tokens_used == 0
    with pytest.raises(SimulationContractError, match="intervencao_humana_obrigatoria"):
        repository.dispatch(
            tenant_id=TENANT_A,
            session_id=UUID(session.session_id),
            command=SimulationCommand.INCREASE_BUDGET,
            command_id="budget",
            actor_id="a",
            max_rounds=2,
            max_tokens=20,
        )


def test_unknown_session_is_not_found_without_falling_back_to_real_tables():
    repository, connection = _repo()
    with pytest.raises(SimulationSessionNotFound):
        repository.dispatch(
            tenant_id=TENANT_A,
            session_id=uuid4(),
            command=SimulationCommand.START,
            command_id="x",
            actor_id="a",
        )
    assert all(
        "FROM simulacao." in query or "set_config" in query or "has_schema_privilege" in query
        for query, _ in connection.executed
    )


def test_unavailable_provider_has_no_connection_or_write_side_effect():
    provider = UnavailableSimulationConnectionProvider()
    repository = SimulationSessionRepository(provider)
    with pytest.raises(SimulationRepositoryError):
        repository.dispatch(
            tenant_id=TENANT_A,
            session_id=uuid4(),
            command=SimulationCommand.START,
            command_id="x",
            actor_id="a",
        )


def test_write_target_guard_rejects_real_schema_and_tables():
    with pytest.raises(SimulationContractError, match="escrita_fora_do_schema_simulacao"):
        assert_simulation_write_target("public", "f102_cases")
