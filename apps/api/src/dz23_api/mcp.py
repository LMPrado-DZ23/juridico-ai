from __future__ import annotations

import hashlib
import json
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Annotated, Final, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Request, Security
from pydantic import AliasChoices, BaseModel, ConfigDict, Field, ValidationError

from .auth import Principal, get_principal
from .cases import CaseDetail, CaseUpdate, _audit_state, _case_from_row, _case_select, _record_audit
from .tenant_context import McpRegistryContext, TenantContext

CONSULTAR_PROCESSO: Final = "consultar_processo"
ATUALIZAR_PROCESSO: Final = "atualizar_processo"
McpToolName = Literal["consultar_processo", "atualizar_processo"]


@dataclass(frozen=True, slots=True)
class McpTool:
    name: McpToolName
    description: str
    required_scope: str
    write: bool
    requires_human_approval: bool
    tenant_scoped: bool = True
    execution_mode: str = "OPERACIONAL"
    approval_boundary: str = "HUMANO_AUTENTICADO"
    input_schema_version: str = "1"
    max_items: int | None = 1
    max_bytes: int | None = 100_000
    idempotent: bool = True
    logs_input_output_hashes: bool = True


TOOL_REGISTRY: tuple[McpTool, ...] = (
    McpTool(
        name=CONSULTAR_PROCESSO,
        description="Consulta um processo da empresa da identidade.",
        required_scope="casos:read",
        write=False,
        requires_human_approval=False,
    ),
    McpTool(
        name=ATUALIZAR_PROCESSO,
        description="Atualiza campos permitidos de um processo da empresa da identidade.",
        required_scope="casos:write",
        write=True,
        requires_human_approval=False,
    ),
)
TOOL_NAMES = tuple(tool.name for tool in TOOL_REGISTRY)
TOOL_DEFINITIONS: dict[McpToolName, McpTool] = {tool.name: tool for tool in TOOL_REGISTRY}


router = APIRouter(prefix="/api/v1/mcp", tags=["mcp"])


def tools_for_scopes(scopes: frozenset[str] | set[str]) -> list[dict[str, object]]:
    return [
        {
            "name": tool.name,
            "description": tool.description,
            "required_scope": tool.required_scope,
            "write": tool.write,
            "requires_human_approval": tool.requires_human_approval,
            "tenantScoped": tool.tenant_scoped,
            "kind": "ESCRITA_CONTROLADA" if tool.write else "LEITURA",
            "executionMode": tool.execution_mode,
            "approvalBoundary": tool.approval_boundary,
            "scopes": [tool.required_scope],
            "inputSchemaVersion": tool.input_schema_version,
            "limits": {"maxItems": tool.max_items, "maxBytes": tool.max_bytes},
            "idempotent": tool.idempotent,
            "logsInputOutputHashes": tool.logs_input_output_hashes,
        }
        for tool in TOOL_REGISTRY
        if tool.required_scope in scopes
    ]


class McpOperationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tool: McpToolName
    input: dict[str, object] = Field(default_factory=dict)
    idempotency_key: str = Field(
        min_length=1,
        max_length=200,
        validation_alias=AliasChoices("idempotency_key", "idempotencyKey"),
    )


class McpConsultInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: UUID


class McpUpdateInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: UUID
    patch: CaseUpdate


class McpOperationResult(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case: dict[str, object]


class McpOperationResponse(BaseModel):
    operation_id: UUID
    tool: McpToolName
    status: Literal["SUCCEEDED"]
    replayed: bool
    input_hash: str = Field(pattern=r"^[a-f0-9]{64}$")
    output_hash: str = Field(pattern=r"^[a-f0-9]{64}$")
    result: McpOperationResult


def _canonical(value: object) -> str:
    return json.dumps(value, default=str, sort_keys=True, separators=(",", ":"))


def _digest(value: object) -> str:
    return hashlib.sha256(_canonical(value).encode("utf-8")).hexdigest()


def _require_scope(context: TenantContext, scope: str) -> None:
    if scope not in context.scopes:
        raise HTTPException(status_code=403, detail="Permissão insuficiente para a ferramenta MCP.")


def _enforce_tool_limits(tool: McpTool, normalized_input: dict[str, object]) -> None:
    if tool.max_bytes is None:
        return
    input_bytes = len(_canonical(normalized_input).encode("utf-8"))
    if input_bytes > tool.max_bytes:
        raise HTTPException(status_code=413, detail="Entrada da ferramenta MCP excede o limite.")


def _case_for_mcp(context: TenantContext, case_id: UUID) -> CaseDetail:
    row = context.connection.execute(
        _case_select(detail=True) + " AND c.id = %s", (case_id,)
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Processo não encontrado.")
    return _case_from_row(row, detail=True)  # type: ignore[return-value]


def _update_case_for_mcp(context: TenantContext, payload: McpUpdateInput) -> CaseDetail:
    values = payload.patch.model_dump(exclude_unset=True)
    if not values:
        raise HTTPException(status_code=422, detail="A atualização MCP exige ao menos um campo.")
    if isinstance(values.get("status"), str) and values["status"].strip().lower() == "archived":
        raise HTTPException(status_code=422, detail="Use a transição de arquivamento autorizada.")
    before_state = _audit_state(context.connection, payload.case_id)
    if before_state is None:
        raise HTTPException(status_code=404, detail="Processo não encontrado.")
    if values.get("responsible_user_id"):
        responsible = context.connection.execute(
            """
            SELECT 1 FROM f102_memberships
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
              AND user_id = %s AND is_active = true
            """,
            (values["responsible_user_id"],),
        ).fetchone()
        if responsible is None:
            raise HTTPException(status_code=422, detail="Responsável não pertence à empresa.")
    column_map = {
        "title": "title",
        "process_number": "process_number",
        "court": "court",
        "court_branch": "court_branch",
        "status": "status",
        "priority": "priority",
        "client_id": "client_id",
        "class_id": "class_id",
        "subject_id": "subject_id",
        "responsible_user_id": "responsible_user_id",
        "value": "value_cents",
        "description": "description",
        "area": "area",
    }
    assignments = [f"{column_map[key]} = %s" for key in values]
    params = [values[key] for key in values] + [payload.case_id]
    updated = context.connection.execute(
        "UPDATE f102_cases SET "
        + ", ".join(assignments)
        + ", updated_at = now() WHERE id = %s AND deleted_at IS NULL RETURNING id",
        params,
    ).fetchone()
    if updated is None:
        raise HTTPException(status_code=404, detail="Processo não encontrado.")
    result = _case_for_mcp(context, payload.case_id)
    _record_audit(
        context,
        case_id=payload.case_id,
        action="case.updated.mcp",
        before_state=before_state,
        after_state=_audit_state(context.connection, payload.case_id),
    )
    return result


McpInput = McpConsultInput | McpUpdateInput
McpHandler = Callable[[TenantContext, McpInput], dict[str, object]]


def _handle_consult(context: TenantContext, payload: McpInput) -> dict[str, object]:
    if not isinstance(payload, McpConsultInput):
        raise HTTPException(status_code=500, detail="Schema MCP incompatível com a ferramenta.")
    return {"case": _case_for_mcp(context, payload.case_id).model_dump(mode="json")}


def _handle_update(context: TenantContext, payload: McpInput) -> dict[str, object]:
    if not isinstance(payload, McpUpdateInput):
        raise HTTPException(status_code=500, detail="Schema MCP incompatível com a ferramenta.")
    return {"case": _update_case_for_mcp(context, payload).model_dump(mode="json")}


TOOL_INPUT_SCHEMAS: dict[McpToolName, type[BaseModel]] = {
    CONSULTAR_PROCESSO: McpConsultInput,
    ATUALIZAR_PROCESSO: McpUpdateInput,
}
TOOL_HANDLERS: dict[McpToolName, McpHandler] = {
    CONSULTAR_PROCESSO: _handle_consult,
    ATUALIZAR_PROCESSO: _handle_update,
}


def _stored_operation(
    context: TenantContext, request: McpOperationRequest, input_hash: str
) -> McpOperationResponse | None:
    row = context.connection.execute(
        """
        SELECT id, tool, input_hash, output_hash, status, result
        FROM f102_mcp_operation_results
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
          AND idempotency_key = %s
        """,
        (request.idempotency_key,),
    ).fetchone()
    if row is None:
        return None
    if row[1] != request.tool or row[2] != input_hash:
        raise HTTPException(
            status_code=409, detail="A chave de idempotência já foi usada com outro comando."
        )
    return McpOperationResponse(
        operation_id=row[0],
        tool=row[1],
        status=row[4],
        replayed=True,
        input_hash=row[2],
        output_hash=row[3],
        result=row[5],
    )


@router.get("/ferramentas", response_model=list[dict[str, object]])
async def list_tools(context: McpRegistryContext) -> list[dict[str, object]]:
    """Retorna capacidades após membership, papel e escopo do token."""
    return tools_for_scopes(context.scopes)


@router.get("/overview", response_model=dict[str, object])
def overview(request: Request, context: McpRegistryContext) -> dict[str, object]:
    """Expõe somente o estado real do servidor MCP para a Central web."""
    rows = context.connection.execute(
        """SELECT id, created_at, tool, status FROM f102_mcp_operation_results
           WHERE tenant_id = %s AND actor_user_id = %s
           ORDER BY created_at DESC, id DESC LIMIT 25""",
        (context.tenant_id, context.subject),
    ).fetchall()
    return {
        "configured": True,
        "baseUrl": str(request.base_url).rstrip("/") + "/api/v1/mcp",
        "tested": True,
        "lastTestAt": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "tenantSource": "IDENTIDADE_AUTENTICADA",
        "tools": tools_for_scopes(context.scopes),
        "connections": [],
        "history": [
            {
                "id": str(row[0]),
                "at": row[1].astimezone(UTC).isoformat().replace("+00:00", "Z"),
                "event": row[2],
                "detail": row[3],
            }
            for row in rows
        ],
    }


@router.post("/executar", response_model=McpOperationResponse)
def execute_operation(
    request: McpOperationRequest, http_request: Request, context: McpRegistryContext
) -> McpOperationResponse:
    """Executa somente ferramentas MCP implementadas, tenant-scoped e idempotentes."""
    tool_definition = TOOL_DEFINITIONS.get(request.tool)
    input_schema = TOOL_INPUT_SCHEMAS.get(request.tool)
    handler = TOOL_HANDLERS.get(request.tool)
    if tool_definition is None or input_schema is None or handler is None:
        raise HTTPException(status_code=500, detail="Registry MCP inconsistente.")
    _require_scope(context, tool_definition.required_scope)
    try:
        parsed_input = input_schema.model_validate(request.input)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail="Entrada da ferramenta MCP inválida.") from exc
    normalized_input = parsed_input.model_dump(mode="json")
    _enforce_tool_limits(tool_definition, normalized_input)
    input_hash = _digest(normalized_input)
    # Serializa somente a mesma chave/empresa para impedir efeitos duplicados em concorrência.
    context.connection.execute(
        "SELECT pg_advisory_xact_lock(hashtext(%s))",
        (f"{context.tenant_id}:{request.idempotency_key}",),
    )
    stored = _stored_operation(context, request, input_hash)
    if stored is not None:
        return stored
    result_value = handler(context, parsed_input)  # type: ignore[arg-type]
    output_hash = _digest(result_value)
    operation_id = uuid4()
    request_id = str(http_request.state.request_id)
    event_hash = _digest(
        {
            "actor_user_id": context.subject,
            "idempotency_key": request.idempotency_key,
            "input_hash": input_hash,
            "operation_id": str(operation_id),
            "output_hash": output_hash,
            "request_id": request_id,
            "tenant_id": str(context.tenant_id),
            "tool": request.tool,
        }
    )
    context.connection.execute(
        """
        INSERT INTO f102_mcp_operation_results
          (id, tenant_id, actor_user_id, request_id, idempotency_key, tool,
           input_schema_version, input_hash, output_hash, event_hash, status, result)
        VALUES (
            %s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s,
            %s, %s, %s, %s, 'SUCCEEDED', %s::jsonb
        )
        """,
        (
            operation_id,
            context.subject,
            request_id,
            request.idempotency_key,
            request.tool,
            tool_definition.input_schema_version,
            input_hash,
            output_hash,
            event_hash,
            _canonical(result_value),
        ),
    )
    return McpOperationResponse(
        operation_id=operation_id,
        tool=request.tool,
        status="SUCCEEDED",
        replayed=False,
        input_hash=input_hash,
        output_hash=output_hash,
        result=result_value,
    )


@router.get("/identidade", response_model=dict[str, object])
async def current_identity(
    principal: Annotated[Principal, Security(get_principal)],
) -> dict[str, object]:
    """Expõe somente a identidade derivada do token; não aceita tenant no payload."""
    return {
        "subject": principal.subject,
        "tenant_scoped": True,
        "scopes": sorted(principal.scopes or frozenset()),
    }
