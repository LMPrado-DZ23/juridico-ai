from unittest.mock import MagicMock
from uuid import uuid4

import pytest
from starlette.requests import Request

from dz23_api.auth import Principal
from dz23_api.config import Settings
from dz23_api.recovery import (
    RecoveryInput,
    _digest,
    issue_codes,
    latest_recovery,
    recovery_status,
    request_recovery,
)
from dz23_api.recovery_operations import decide_request, expire_requests


@pytest.fixture
def settings():
    return Settings(
        auth_mode="oidc",
        jwt_issuer="https://issuer.example/auth/v1",
        jwt_audience="authenticated",
        jwt_jwks_url="https://issuer.example/jwks",
        supabase_passkeys_enabled=True,
        passkey_rp_id="example.com",
        passkey_origins="https://app.example.com",
        recovery_codes_enabled=True,
        recovery_codes_pepper="synthetic-test-pepper-12345678901234567890",
    )


@pytest.fixture
def request_stub():
    return Request({"type": "http", "method": "POST", "path": "/", "headers": []})


def cursor(row):
    result = MagicMock()
    result.fetchone.return_value = row
    return result


def test_codes_are_random_and_only_keyed_digests_are_stored(settings, request_stub):
    connection = MagicMock()
    connection.execute.return_value = cursor(None)
    subject = str(uuid4())
    result = issue_codes(request_stub, Principal(subject, None, None), connection, settings)
    assert len(set(result.codigos)) == 10
    inserts = [
        call.args[1]
        for call in connection.execute.call_args_list
        if call.args[0].startswith("INSERT INTO security_recovery_codes")
    ]
    assert {values[2] for values in inserts} == {
        _digest(settings, subject, code) for code in result.codigos
    }
    assert not any(code in str(inserts) for code in result.codigos)
    assert _digest(settings, subject, result.codigos[0]) != _digest(
        settings, str(uuid4()), result.codigos[0]
    )
    connection.commit.assert_called_once()


def test_invalid_code_attempt_is_committed_without_request(settings, request_stub):
    connection = MagicMock()
    connection.execute.return_value = cursor(None)
    response = request_recovery(
        RecoveryInput(codigo="A" * 32),
        request_stub,
        Principal(str(uuid4()), None, None, supabase_aal="aal1"),
        connection,
        settings,
    )
    assert response.status_code == 400
    assert not any(
        call.args[0].startswith("INSERT INTO security_recovery_requests")
        for call in connection.execute.call_args_list
    )
    connection.commit.assert_called_once()


def test_aal2_and_missing_session_cannot_recover(settings, request_stub):
    from dz23_api.errors import ProblemHTTPError

    for aal in (None, "aal2"):
        connection = MagicMock()
        with pytest.raises(ProblemHTTPError):
            request_recovery(
                RecoveryInput(codigo="A" * 32),
                request_stub,
                Principal(str(uuid4()), None, None, supabase_aal=aal),
                connection,
                settings,
            )
        connection.execute.assert_not_called()


def test_operator_denied_before_reading_requests():
    connection = MagicMock()
    connection.execute.return_value = cursor((False,))
    with pytest.raises(PermissionError):
        decide_request(connection, uuid4(), "concluida", uuid4(), external_verified=True)
    assert connection.execute.call_count == 1
    with pytest.raises(PermissionError):
        expire_requests(connection)


def test_decision_is_idempotent_and_conflicting_decision_is_rejected():
    evidence = uuid4()
    connection = MagicMock()
    connection.execute.side_effect = [
        cursor((True,)),
        cursor((uuid4(), "concluida", evidence, False)),
    ]
    assert (
        decide_request(connection, uuid4(), "concluida", evidence, external_verified=True)
        == "concluida"
    )
    connection.execute.side_effect = [
        cursor((True,)),
        cursor((uuid4(), "concluida", evidence, False)),
    ]
    with pytest.raises(ValueError):
        decide_request(connection, uuid4(), "rejeitada", evidence)


def test_expired_request_cannot_be_completed():
    connection = MagicMock()
    connection.execute.side_effect = [cursor((True,)), cursor((uuid4(), "pendente", None, True))]
    with pytest.raises(ValueError):
        decide_request(connection, uuid4(), "concluida", uuid4(), external_verified=True)


def test_completion_requires_external_verification():
    connection = MagicMock()
    with pytest.raises(ValueError, match="verificação externa"):
        decide_request(connection, uuid4(), "concluida", uuid4())
    connection.execute.assert_not_called()


def test_status_requires_identity_and_never_returns_another_subject(settings, request_stub):
    from dz23_api.errors import ProblemHTTPError

    connection = MagicMock()
    connection.execute.return_value = cursor(None)
    subject = str(uuid4())
    principal = Principal(subject, None, None, supabase_aal="aal1")
    request_id = uuid4()
    with pytest.raises(ProblemHTTPError) as error:
        recovery_status(request_id, request_stub, principal, connection, settings)
    assert error.value.response.status_code == 404
    assert connection.execute.call_args.args[1] == (request_id, subject)
    assert latest_recovery(request_stub, principal, connection, settings) is None
    assert connection.execute.call_args.args[1] == (subject,)


def test_rate_limit_does_not_consume_code(settings, request_stub):
    connection = MagicMock()
    connection.execute.return_value = cursor((5, True))
    result = request_recovery(
        RecoveryInput(codigo="A" * 32),
        request_stub,
        Principal(str(uuid4()), None, None, supabase_aal="aal1"),
        connection,
        settings,
    )
    assert result.status_code == 429
    assert not any(
        "UPDATE security_recovery_codes" in call.args[0]
        for call in connection.execute.call_args_list
    )
