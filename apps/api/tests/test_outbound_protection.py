from __future__ import annotations

import pytest

from dz23_api.outbound_protection import (
    CaseSecrecy,
    OutboundAuthorization,
    OutboundBlockedError,
    SecrecyLevel,
    inspect_before_send,
    pseudonymize,
)

KEY = b"synthetic-company-pseudonym-key-0001"


def _auth(**overrides: object) -> OutboundAuthorization:
    values = {
        "level2_external_release": True,
        "lawyer_confirmed": True,
        "admin_provider_release": True,
        "contract_and_region_approved": True,
        "exact_text_reviewed": True,
        "sensitive_provider_approved": True,
    }
    values.update(overrides)
    return OutboundAuthorization(**values)


def test_structured_identifiers_are_replaced_and_notice_rejects_anonymity_claim():
    result = inspect_before_send(
        "Nome: Maria Silva\nCPF: 123.456.789-09\nE-mail: maria@example.test",
        case_id="case-synthetic-1",
        secrecy=CaseSecrecy(),
        authorization=_auth(),
        company_key=KEY,
    )

    assert "123.456.789-09" not in result.text
    assert "maria@example.test" not in result.text
    assert "MARIA" not in result.text.upper()
    assert "pseudonimizado" in result.privacy_notice
    assert "não é anonimato" in result.privacy_notice


def test_rg_is_replaced_before_external_send():
    result = inspect_before_send(
        "Documento: RG 12.345.678-9",
        case_id="case-rg",
        secrecy=CaseSecrecy(),
        authorization=_auth(),
        company_key=KEY,
    )

    assert "12.345.678-9" not in result.text
    assert "RG_" in result.text


def test_same_value_is_stable_inside_case_but_not_reused_across_cases():
    first = pseudonymize("CPF: 123.456.789-09", case_id="case-a", company_key=KEY)
    repeated = pseudonymize("CPF: 123.456.789-09", case_id="case-a", company_key=KEY)
    other_case = pseudonymize("CPF: 123.456.789-09", case_id="case-b", company_key=KEY)

    assert first == repeated
    assert first != other_case


def test_level_one_never_leaves_external_provider_even_when_admin_approves():
    with pytest.raises(OutboundBlockedError, match="nível 1"):
        inspect_before_send(
            "Nome: Menor Sintético\nCPF: 123.456.789-09",
            case_id="case-secret",
            secrecy=CaseSecrecy(child_or_adolescent=True),
            authorization=_auth(),
            company_key=KEY,
        )


def test_level_one_can_use_local_model_without_leaking_direct_identifier():
    result = inspect_before_send(
        "Nome: Menor Sintético\nCPF: 123.456.789-09",
        case_id="case-local",
        secrecy=CaseSecrecy(child_or_adolescent=True),
        authorization=_auth(local_model=True),
        company_key=KEY,
    )

    assert result.level is SecrecyLevel.NEVER_LEAVES
    assert "123.456.789-09" not in result.text


def test_level_two_fails_closed_without_exact_human_review():
    with pytest.raises(OutboundBlockedError, match="nível 2"):
        inspect_before_send(
            "Nome: Parte Sintética\nconteúdo de segredo de justiça",
            case_id="case-level-2",
            secrecy=CaseSecrecy(secret_justice=True),
            authorization=_auth(exact_text_reviewed=False),
            company_key=KEY,
        )


def test_detector_uncertainty_blocks_before_any_payload_is_returned():
    with pytest.raises(OutboundBlockedError, match="dúvida"):
        inspect_before_send(
            "Texto sintético sem classificação conclusiva",
            case_id="case-uncertain",
            secrecy=CaseSecrecy(),
            authorization=_auth(detector_uncertain=True),
            company_key=KEY,
        )


def test_sensitive_case_requires_authorized_provider():
    with pytest.raises(OutboundBlockedError, match="dado sensível"):
        inspect_before_send(
            "Saúde: informação sintética",
            case_id="case-sensitive",
            secrecy=CaseSecrecy(sensitive_data=True),
            authorization=_auth(sensitive_provider_approved=False),
            company_key=KEY,
        )


def test_residual_structured_identifier_is_blocked_instead_of_sent(monkeypatch):
    monkeypatch.setattr(
        "dz23_api.outbound_protection.pseudonymize",
        lambda *args, **kwargs: "Telefone: +55 61 99999-0000",
    )

    with pytest.raises(OutboundBlockedError, match="residual"):
        inspect_before_send(
            "Telefone: +55 61 99999-0000",
            case_id="case-residual",
            secrecy=CaseSecrecy(),
            authorization=_auth(),
            company_key=KEY,
        )
