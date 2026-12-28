from __future__ import annotations

from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

import psycopg
from fastapi import Depends, Request, Security
from fastapi.security import SecurityScopes

from .auth import Principal, get_principal
from .database import get_connection
from .errors import ProblemHTTPError, problem_response

ROLE_SCOPES: dict[str, frozenset[str]] = {
    "admin_empresa": frozenset({"casos:read", "casos:write", "mcp:read", "portal:manage"}),
    "advogado": frozenset({"casos:read", "casos:write", "mcp:read"}),
    "leitor_cliente": frozenset({"portal:read"}),
}


@dataclass(frozen=True, slots=True)
class TenantContext:
    connection: psycopg.Connection
    subject: str
    tenant_id: UUID
    role: str
    scopes: frozenset[str]


def _context_error(request: Request, *, code: str, title: str, detail: str, status: int = 403):
    raise ProblemHTTPError(
        problem_response(request, status=status, code=code, title=title, detail=detail)
    )


def _set_transaction_context(
    connection: psycopg.Connection, *, subject: str, tenant_id: UUID | None
):
    connection.execute("SELECT set_config('app.user_id', %s, true)", (subject,))
    if tenant_id is not None:
        connection.execute("SELECT set_config('app.tenant_id', %s, true)", (str(tenant_id),))


def _check_expected_company(request: Request, tenant_id: UUID) -> None:
    """O cabeçalho é uma precondição de concorrência, nunca uma seleção de empresa."""
    values = request.headers.getlist("x-expected-company-id")
    if not values:
        return  # Clientes anteriores não enviam a precondição.
    try:
        expected = UUID(values[0])
        valid = len(values) == 1 and str(expected) == values[0].lower()
    except ValueError:
        valid = False
        expected = None
    if not valid:
        _context_error(
            request,
            status=400,
            code="invalid_company_precondition",
            title="Precondição de empresa inválida",
            detail="Informe um identificador de empresa válido.",
        )
    if expected != tenant_id:
        _context_error(
            request,
            status=409,
            code="tenant_context_changed",
            title="Contexto de empresa alterado",
            detail="A empresa ativa mudou. Atualize a sessão antes de continuar.",
        )


def get_tenant_context(
    request: Request,
    security_scopes: SecurityScopes,
    # Escopos de domínio são avaliados abaixo a partir do papel persistido;
    # o JWT só autentica a identidade nesta dependência.
    principal: Annotated[Principal, Depends(get_principal)],
    connection: Annotated[psycopg.Connection, Depends(get_connection)],
) -> TenantContext:
    _set_transaction_context(connection, subject=principal.subject, tenant_id=None)
    memberships = connection.execute(
        """
        SELECT tenant_id, role
        FROM f102_memberships
        WHERE user_id = %s AND is_active = true
        ORDER BY tenant_id
        """,
        (principal.subject,),
    ).fetchall()
    if not memberships:
        _context_error(
            request,
            code="tenant_membership_required",
            title="Associação à empresa necessária",
            detail="A identidade autenticada não está associada à empresa solicitada.",
        )

    tenant_id: UUID
    if len(memberships) == 1:
        tenant_id = memberships[0][0]
    elif principal.tenant_id:
        try:
            candidate = UUID(principal.tenant_id)
        except ValueError:
            candidate = None
        matching = [row for row in memberships if row[0] == candidate]
        if not matching:
            _context_error(
                request,
                code="tenant_membership_required",
                title="Associação à empresa necessária",
                detail="A empresa indicada não pertence às associações ativas da identidade.",
            )
        tenant_id = matching[0][0]
    else:
        _context_error(
            request,
            code="tenant_selection_required",
            title="Empresa ativa necessária",
            detail=(
                "A identidade possui mais de uma empresa ativa e precisa de um "
                "contexto emitido pelo servidor."
            ),
            status=409,
        )

    role = str(next(row[1] for row in memberships if row[0] == tenant_id))
    role_scopes = ROLE_SCOPES.get(role, frozenset())
    # O papel é a autorização server-side. Claims de escopo presentes no token
    # podem apenas restringir a sessão; a ausência de `scope` em IdPs como
    # Supabase não pode transformar uma membership válida em acesso impossível.
    effective_scopes = role_scopes if principal.scopes is None else role_scopes & principal.scopes
    missing = set(security_scopes.scopes) - effective_scopes
    if missing:
        _context_error(
            request,
            code="insufficient_permission",
            title="Permissão insuficiente",
            detail="O papel associado à identidade não permite esta operação.",
        )

    _check_expected_company(request, tenant_id)
    _set_transaction_context(connection, subject=principal.subject, tenant_id=tenant_id)
    connection.execute("SELECT set_config('app.role', %s, true)", (role,))
    return TenantContext(
        connection=connection,
        subject=principal.subject,
        tenant_id=tenant_id,
        role=role,
        scopes=effective_scopes,
    )


CasesReadContext = Annotated[TenantContext, Security(get_tenant_context, scopes=["casos:read"])]
CasesWriteContext = Annotated[TenantContext, Security(get_tenant_context, scopes=["casos:write"])]
PortalReadContext = Annotated[TenantContext, Security(get_tenant_context, scopes=["portal:read"])]
PortalManageContext = Annotated[
    TenantContext, Security(get_tenant_context, scopes=["portal:manage"])
]
McpRegistryContext = Annotated[TenantContext, Security(get_tenant_context, scopes=["mcp:read"])]
