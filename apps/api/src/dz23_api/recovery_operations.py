"""Decisões operacionais de suporte. Nenhuma função altera a sessão ou fatores MFA."""

from __future__ import annotations

import argparse
import os
import sys
from uuid import UUID, uuid4

import psycopg


def _require_operator(connection: psycopg.Connection) -> None:
    row = connection.execute(
        "SELECT pg_has_role(session_user, 'dz23_recovery_operator', 'member')"
    ).fetchone()
    if not row or not row[0]:
        raise PermissionError("Operador de recuperação não autorizado")


def decide_request(
    connection: psycopg.Connection,
    request_id: UUID,
    decision: str,
    evidence_id: UUID,
    *,
    external_verified: bool = False,
) -> str:
    """Decisão manual idempotente, dentro da transação do chamador."""
    if decision not in {"concluida", "rejeitada"} or not evidence_id.int:
        raise ValueError("Decisão ou referência de evidência inválida")
    if decision == "concluida" and not external_verified:
        raise ValueError("Conclusão exige verificação externa pelo operador")
    _require_operator(connection)
    row = connection.execute(
        "SELECT subject, status, evidence_id, created_at <= now() - interval '7 days' "
        "FROM security_recovery_requests WHERE id = %s FOR UPDATE",
        (request_id,),
    ).fetchone()
    if row is None:
        raise LookupError("Solicitação não encontrada")
    subject, status, previous_evidence, expired = row
    if status != "pendente":
        if status == decision and previous_evidence == evidence_id:
            return status
        raise ValueError("Solicitação já encerrada com outra decisão")
    if expired:
        raise ValueError("Solicitação vencida deve ser expirada")
    _record_decision(connection, request_id, subject, decision, evidence_id)
    return decision


def _record_decision(connection, request_id, subject, status, evidence_id) -> None:
    connection.execute(
        "UPDATE security_recovery_requests SET status = %s, decided_at = now(), "
        "decided_by = session_user, evidence_id = %s WHERE id = %s AND status = 'pendente'",
        (status, evidence_id, request_id),
    )
    connection.execute(
        "INSERT INTO security_recovery_events (id, request_id, subject, event, actor, evidence_id) "
        "VALUES (%s, %s, %s, %s, session_user, %s)",
        (uuid4(), request_id, subject, status, evidence_id),
    )


def expire_requests(connection: psycopg.Connection) -> int:
    """Expira lotes vencidos; a linha e seu evento são gravados juntos."""
    _require_operator(connection)
    rows = connection.execute(
        "SELECT id, subject FROM security_recovery_requests WHERE status = 'pendente' "
        "AND created_at <= now() - interval '7 days' ORDER BY created_at "
        "LIMIT 100 FOR UPDATE SKIP LOCKED"
    ).fetchall()
    for request_id, subject in rows:
        _record_decision(connection, request_id, subject, "expirada", None)
    return len(rows)


def main() -> int:
    parser = argparse.ArgumentParser(description="Operação autorizada de recuperação")
    commands = parser.add_subparsers(dest="command", required=True)
    decision = commands.add_parser("decidir")
    decision.add_argument("solicitacao", type=UUID)
    decision.add_argument("resultado", choices=["concluida", "rejeitada"])
    decision.add_argument("evidencia", type=UUID)
    commands.add_parser("expirar")
    args = parser.parse_args()
    url = os.environ.get("DZ23_RECOVERY_OPERATOR_DATABASE_URL")
    if not url:
        print("Conexão de operador não configurada.", file=sys.stderr)
        return 1
    try:
        confirmed = False
        if args.command == "decidir" and args.resultado == "concluida":
            if not sys.stdin.isatty():
                print("Conclusão exige confirmação interativa do operador.", file=sys.stderr)
                return 1
            print("Confirme somente após verificar revogação e novo TOTP no Supabase.")
            confirmed = input(
                "Digite o UUID da solicitação para atestar a verificação: "
            ).strip() == str(args.solicitacao)
        with psycopg.connect(url) as connection:
            if args.command == "expirar":
                result = str(expire_requests(connection))
            else:
                result = decide_request(
                    connection,
                    args.solicitacao,
                    args.resultado,
                    args.evidencia,
                    external_verified=confirmed,
                )
        print(result)
        return 0
    except (psycopg.Error, PermissionError, ValueError, LookupError):
        print(
            "Operação recusada ou indisponível. Verifique a solicitação e a auditoria.",
            file=sys.stderr,
        )
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
