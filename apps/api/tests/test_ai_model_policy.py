from __future__ import annotations

import pytest
from pydantic import ValidationError

from dz23_api.ai_credentials import AiProvider
from dz23_api.ai_model_policy import (
    BudgetLimit,
    BudgetSnapshot,
    BudgetUsage,
    ModelCandidate,
    ModelSelection,
    ModelSelectionCatalog,
    ProviderAuthorization,
    ProviderResponseIdentity,
    SelectionError,
    SelectionMode,
    SelectionRequest,
    TaskKind,
    TokenEstimate,
    budget_thresholds,
    select_model,
    validate_provider_response,
)


def _candidate(provider: AiProvider, model: str, *, price: int, quality: int = 50, tasks=None):
    return ModelCandidate(
        provider=provider,
        model=model,
        tasks=frozenset(tasks or {TaskKind.SUMMARY}),
        quality_rank=quality,
        input_micros_per_1k=price,
        output_micros_per_1k=price,
        max_input_tokens=10_000,
        max_output_tokens=2_000,
        homologated=True,
        sequence=1,
    )


def _budget(*, max_tokens=10_000, max_micros=10_000, used_tokens=0, used_micros=0):
    pair = (
        BudgetLimit(max_tokens=max_tokens, max_micros=max_micros),
        BudgetUsage(tokens=used_tokens, micros=used_micros),
    )
    return BudgetSnapshot(action=pair, case=pair, person=pair, company=pair)


def _request(**overrides):
    value = {
        "company_id": "company-1",
        "task": TaskKind.SUMMARY,
        "estimate": TokenEstimate(input_tokens=100, output_tokens=100),
    }
    value.update(overrides)
    return SelectionRequest(**value)


def _auth(*, provider=AiProvider.OPENAI, model="cheap", company="company-1", enabled=True):
    return ProviderAuthorization(
        company_id=company,
        provider=provider,
        models=frozenset({model}),
        enabled=enabled,
    )


def test_automatic_selects_cheapest_authorized_homologated_model_deterministically():
    catalog = ModelSelectionCatalog(
        sequence=7,
        candidates=(
            _candidate(AiProvider.ANTHROPIC, "strong", price=80, quality=90),
            _candidate(AiProvider.OPENAI, "cheap", price=10, quality=50),
        ),
    )

    result = select_model(
        _request(),
        catalog=catalog,
        authorizations=[_auth(model="cheap"), _auth(provider=AiProvider.ANTHROPIC, model="strong")],
        budget=_budget(),
    )

    assert (result.provider, result.model, result.estimated_micros) == (
        AiProvider.OPENAI,
        "cheap",
        2,
    )
    assert result.catalog_sequence == 7


def test_automatic_compares_actual_estimate_not_only_unit_price_sum():
    input_heavy = _candidate(AiProvider.OPENAI, "input-heavy", price=1)
    output_heavy = _candidate(AiProvider.ANTHROPIC, "output-heavy", price=2)
    input_heavy = input_heavy.model_copy(
        update={"input_micros_per_1k": 1, "output_micros_per_1k": 100}
    )
    output_heavy = output_heavy.model_copy(
        update={"input_micros_per_1k": 100, "output_micros_per_1k": 2}
    )
    catalog = ModelSelectionCatalog(sequence=1, candidates=(input_heavy, output_heavy))

    result = select_model(
        _request(estimate=TokenEstimate(input_tokens=1000, output_tokens=10)),
        catalog=catalog,
        authorizations=[
            _auth(model="input-heavy"),
            _auth(provider=AiProvider.ANTHROPIC, model="output-heavy"),
        ],
        budget=_budget(max_micros=200_000),
    )

    assert result.model == "input-heavy"


def test_automatic_breaks_equal_cost_ties_in_favor_of_quality():
    catalog = ModelSelectionCatalog(
        sequence=1,
        candidates=(
            _candidate(AiProvider.OPENAI, "lower-quality", price=10, quality=20),
            _candidate(AiProvider.ANTHROPIC, "higher-quality", price=10, quality=80),
        ),
    )

    result = select_model(
        _request(),
        catalog=catalog,
        authorizations=[
            _auth(model="lower-quality"),
            _auth(provider=AiProvider.ANTHROPIC, model="higher-quality"),
        ],
        budget=_budget(),
    )

    assert result.model == "higher-quality"


def test_rejects_provider_or_model_not_authorized():
    catalog = ModelSelectionCatalog(
        sequence=1, candidates=(_candidate(AiProvider.OPENAI, "cheap", price=10),)
    )

    with pytest.raises(SelectionError, match="autorizado"):
        select_model(
            _request(),
            catalog=catalog,
            authorizations=[_auth(provider=AiProvider.ANTHROPIC)],
            budget=_budget(),
        )


def test_rejects_cross_company_and_conflicting_authorization():
    catalog = ModelSelectionCatalog(
        sequence=1, candidates=(_candidate(AiProvider.OPENAI, "cheap", price=10),)
    )

    with pytest.raises(SelectionError, match="autorizado"):
        select_model(
            _request(),
            catalog=catalog,
            authorizations=[_auth(company="company-2")],
            budget=_budget(),
        )

    with pytest.raises(SelectionError, match="autorizado"):
        select_model(
            _request(),
            catalog=catalog,
            authorizations=[_auth(), _auth(enabled=False)],
            budget=_budget(),
        )


def test_rejects_budget_exceeded_in_every_dimension():
    catalog = ModelSelectionCatalog(
        sequence=1, candidates=(_candidate(AiProvider.OPENAI, "cheap", price=10),)
    )
    budget = _budget(max_tokens=100, max_micros=10_000)

    with pytest.raises(SelectionError, match="orçamento"):
        select_model(_request(), catalog=catalog, authorizations=[_auth()], budget=budget)


@pytest.mark.parametrize("dimension", ["action", "case", "person", "company"])
def test_rejects_exhausted_each_budget_dimension(dimension):
    catalog = ModelSelectionCatalog(
        sequence=1, candidates=(_candidate(AiProvider.OPENAI, "cheap", price=10),)
    )
    pair_ok = (
        BudgetLimit(max_tokens=10_000, max_micros=10_000),
        BudgetUsage(tokens=0, micros=0),
    )
    pair_exhausted = (
        BudgetLimit(max_tokens=100, max_micros=1),
        BudgetUsage(tokens=100, micros=1),
    )
    values = {name: pair_ok for name in ("action", "case", "person", "company")}
    values[dimension] = pair_exhausted

    with pytest.raises(SelectionError, match="orçamento"):
        select_model(
            _request(),
            catalog=catalog,
            authorizations=[_auth()],
            budget=BudgetSnapshot(**values),
        )


def test_manual_non_homologated_model_is_rejected():
    catalog = ModelSelectionCatalog(
        sequence=1, candidates=(_candidate(AiProvider.OPENAI, "approved", price=10),)
    )
    request = _request(
        mode=SelectionMode.MANUAL, manual_provider=AiProvider.OPENAI, manual_model="not-approved"
    )

    with pytest.raises(SelectionError, match="manual não homologado"):
        select_model(
            request, catalog=catalog, authorizations=[_auth(model="not-approved")], budget=_budget()
        )


def test_provider_divergence_in_response_is_rejected():
    catalog = ModelSelectionCatalog(
        sequence=1, candidates=(_candidate(AiProvider.OPENAI, "cheap", price=10),)
    )
    selection = select_model(
        _request(), catalog=catalog, authorizations=[_auth()], budget=_budget()
    )

    with pytest.raises(SelectionError, match="diverge"):
        validate_provider_response(
            selection,
            ProviderResponseIdentity(provider=AiProvider.ANTHROPIC, model="cheap"),
        )

    with pytest.raises(SelectionError, match="diverge"):
        validate_provider_response(
            selection, ProviderResponseIdentity(provider=AiProvider.OPENAI, model=None)
        )

    validate_provider_response(
        selection, ProviderResponseIdentity(provider=AiProvider.OPENAI, model="cheap")
    )


def test_rejects_unhomologated_response_and_invalid_token_types():
    with pytest.raises(SelectionError, match="diverge"):
        validate_provider_response(
            ModelSelection(
                provider=AiProvider.OPENAI,
                model="cheap",
                estimated_micros=1,
                catalog_sequence=1,
                homologated=False,
                mode=SelectionMode.MANUAL,
            ),
            ProviderResponseIdentity(provider=AiProvider.OPENAI, model="cheap"),
        )

    with pytest.raises(ValidationError, match="tokens"):
        TokenEstimate(input_tokens=0, output_tokens=0)

    with pytest.raises(ValidationError):
        TokenEstimate(input_tokens=True, output_tokens=1)

    with pytest.raises(ValidationError):
        ModelCandidate(
            provider=AiProvider.OPENAI,
            model="   ",
            tasks=frozenset({TaskKind.SUMMARY}),
            quality_rank=1,
            input_micros_per_1k=1,
            output_micros_per_1k=1,
            max_input_tokens=1,
            max_output_tokens=1,
            sequence=1,
        )


def test_manual_homologated_choice_stays_within_authorized_provider():
    catalog = ModelSelectionCatalog(
        sequence=1,
        candidates=(
            _candidate(AiProvider.OPENAI, "cheap", price=10),
            _candidate(AiProvider.OPENAI, "better", price=20, quality=90),
        ),
    )
    result = select_model(
        _request(
            mode=SelectionMode.MANUAL, manual_provider=AiProvider.OPENAI, manual_model="better"
        ),
        catalog=catalog,
        authorizations=[_auth(model="better")],
        budget=_budget(),
    )

    assert result.model == "better"


def test_automatic_and_economy_are_deterministic_and_maximum_quality_is_explicit():
    catalog = ModelSelectionCatalog(
        sequence=1,
        candidates=(
            _candidate(AiProvider.OPENAI, "cheap", price=10, quality=20),
            _candidate(AiProvider.ANTHROPIC, "strong", price=20, quality=90),
        ),
    )
    auth = [_auth(model="cheap"), _auth(provider=AiProvider.ANTHROPIC, model="strong")]

    automatic = select_model(_request(), catalog=catalog, authorizations=auth, budget=_budget())
    economy = select_model(
        _request(mode=SelectionMode.ECONOMY), catalog=catalog, authorizations=auth, budget=_budget()
    )
    maximum = select_model(
        _request(mode=SelectionMode.MAXIMUM_QUALITY),
        catalog=catalog,
        authorizations=auth,
        budget=_budget(),
    )

    assert (automatic.model, economy.model, maximum.model) == ("cheap", "cheap", "strong")


def test_thresholds_are_ceilings_and_reject_negative_projection():
    snapshot = _budget(max_tokens=1000, max_micros=1000, used_tokens=499, used_micros=499)
    thresholds = budget_thresholds(snapshot, tokens=1, micros=1)
    assert thresholds["case_tokens_percent"] == 50
    assert thresholds["case_micros_percent"] == 50

    with pytest.raises(SelectionError, match="inválido"):
        budget_thresholds(snapshot, tokens=-1, micros=0)
