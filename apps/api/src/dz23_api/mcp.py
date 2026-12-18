from __future__ import annotations

from dataclasses import dataclass
from typing import Annotated

from fastapi import APIRouter, Security

from .auth import Principal, get_principal
from .tenant_context import McpRegistryContext


@dataclass(frozen=True, slots=True)
class McpTool:
    name: str
    description: str
    required_scope: str
    write: bool
    requires_human_approval: bool
    tenant_scoped: bool = True


TOOL_REGISTRY: tuple[McpTool, ...] = (
    McpTool(
        name="casos.consultar",
        description="Consulta casos autorizados da empresa da identidade.",
        required_scope="casos:read",
        write=False,
        requires_human_approval=False,
    ),
    McpTool(
        name="minutas.solicitar_aprovacao",
        description="Solicita revisão humana de uma minuta; não aprova automaticamente.",
        required_scope="minutas:write",
        write=True,
        requires_human_approval=True,
    ),
)


router = APIRouter(prefix="/api/v1/mcp", tags=["mcp"])


def tools_for_scopes(scopes: frozenset[str] | set[str]) -> list[dict[str, object]]:
    return [
        {
            "name": tool.name,
            "description": tool.description,
            "required_scope": tool.required_scope,
            "write": tool.write,
            "requires_human_approval": tool.requires_human_approval,
            "tenant_scoped": tool.tenant_scoped,
        }
        for tool in TOOL_REGISTRY
        if tool.required_scope in scopes
    ]


@router.get("/ferramentas", response_model=list[dict[str, object]])
async def list_tools(context: McpRegistryContext) -> list[dict[str, object]]:
    """Retorna capacidades após membership, papel e escopo do token."""
    return tools_for_scopes(context.scopes)


@router.get("/identidade", response_model=dict[str, object])
async def current_identity(
    principal: Annotated[Principal, Security(get_principal)],
) -> dict[str, object]:
    """Expõe somente a identidade derivada do token; não aceita tenant no payload."""
    return {
        "subject": principal.subject,
        "tenant_scoped": True,
        "scopes": sorted(principal.scopes),
    }
