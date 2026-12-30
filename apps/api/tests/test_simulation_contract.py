from __future__ import annotations

import pytest

from dz23_api.simulation_contract import (
    SimulationCommand,
    SimulationContractError,
    SimulationSession,
    SimulationState,
    assert_simulation_write_target,
)


def _started() -> SimulationSession:
    return SimulationSession("sessao-sintetica").dispatch(
        SimulationCommand.START, command_id="start-1"
    )


def test_terminal_states_reject_new_commands_and_keep_duplicate_idempotent():
    completed = (
        _started()
        .dispatch(SimulationCommand.BEGIN_REVIEW, command_id="review-1")
        .dispatch(
            SimulationCommand.COMPLETE_REVIEW,
            command_id="complete-1",
            human_actor_id="advogado-1",
        )
    )
    assert completed.state is SimulationState.CONCLUIDA
    assert (
        completed.dispatch(SimulationCommand.COMPLETE_REVIEW, command_id="complete-1") == completed
    )
    with pytest.raises(SimulationContractError, match="sessao_terminal"):
        completed.dispatch(SimulationCommand.START, command_id="after-terminal")


def test_cancel_is_terminal():
    cancelled = _started().dispatch(SimulationCommand.CANCEL, command_id="cancel-1")
    assert cancelled.state is SimulationState.CANCELADA
    with pytest.raises(SimulationContractError, match="sessao_terminal"):
        cancelled.dispatch(SimulationCommand.PAUSE, command_id="after-cancel")


def test_pause_and_resume_are_idempotent():
    paused = _started().dispatch(SimulationCommand.PAUSE, command_id="pause-1")
    assert paused.state is SimulationState.PAUSADA
    assert paused.dispatch(SimulationCommand.PAUSE, command_id="pause-1") == paused
    resumed = paused.dispatch(SimulationCommand.RESUME, command_id="resume-1")
    assert resumed.state is SimulationState.EM_FASE
    assert resumed.dispatch(SimulationCommand.RESUME, command_id="resume-1") == resumed


def test_round_and_token_ceiling_pauses_without_consuming_overage():
    running = SimulationSession("sessao-sintetica", max_rounds=2, max_tokens=100).dispatch(
        SimulationCommand.START, command_id="start-1"
    )
    running = running.dispatch(
        SimulationCommand.RECORD_ROUND, command_id="round-1", rounds=1, tokens=60
    )
    paused = running.dispatch(
        SimulationCommand.RECORD_ROUND, command_id="round-2", rounds=1, tokens=50
    )
    assert paused.state is SimulationState.PAUSADA
    assert paused.pause_reason == "teto_atingido"
    assert (paused.rounds_used, paused.tokens_used) == (1, 60)
    with pytest.raises(SimulationContractError, match="teto_atingido"):
        paused.dispatch(SimulationCommand.RESUME, command_id="resume-1")


def test_human_intervention_is_required_before_continuing_and_concluding():
    waiting = _started().dispatch(SimulationCommand.REQUEST_HUMAN, command_id="ask-1")
    assert waiting.human_intervention_required is True
    with pytest.raises(SimulationContractError, match="intervencao_humana_obrigatoria"):
        waiting.dispatch(SimulationCommand.PROVIDE_HUMAN, command_id="answer-1")
    running = waiting.dispatch(
        SimulationCommand.PROVIDE_HUMAN,
        command_id="answer-1",
        human_actor_id="advogado-1",
    )
    assert running.state is SimulationState.EM_FASE
    with pytest.raises(SimulationContractError, match="intervencao_humana_obrigatoria"):
        running.dispatch(SimulationCommand.BEGIN_REVIEW, command_id="review-1").dispatch(
            SimulationCommand.COMPLETE_REVIEW, command_id="complete-1"
        )


def test_budget_increase_requires_human_and_allows_resume_after_ceiling():
    paused = (
        SimulationSession("sessao-sintetica", max_rounds=1, max_tokens=10)
        .dispatch(SimulationCommand.START, command_id="start-1")
        .dispatch(SimulationCommand.RECORD_ROUND, command_id="round-1", tokens=11)
    )
    with pytest.raises(SimulationContractError, match="intervencao_humana_obrigatoria"):
        paused.dispatch(
            SimulationCommand.INCREASE_BUDGET,
            command_id="budget-1",
            max_rounds=2,
            max_tokens=20,
        )
    expanded = paused.dispatch(
        SimulationCommand.INCREASE_BUDGET,
        command_id="budget-1",
        human_actor_id="advogado-1",
        max_rounds=2,
        max_tokens=20,
    )
    assert (
        expanded.dispatch(SimulationCommand.RESUME, command_id="resume-1").state
        is SimulationState.EM_FASE
    )


@pytest.mark.parametrize(
    ("schema", "table"),
    [
        ("public", "f102_cases"),
        ("public", "f201_documents"),
        ("real", "cases"),
        ("simulacao", "f102_cases"),
    ],
)
def test_real_domain_write_targets_are_rejected(schema: str, table: str):
    with pytest.raises(SimulationContractError, match="escrita_fora_do_schema_simulacao"):
        assert_simulation_write_target(schema, table)


def test_only_versioned_simulation_tables_are_allowed():
    assert_simulation_write_target("simulacao", "sessoes")
    assert_simulation_write_target("simulacao", "eventos")
    assert_simulation_write_target("simulacao", "achados")
