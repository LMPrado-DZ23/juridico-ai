from __future__ import annotations

import json

from .mcp import TOOL_REGISTRY


def render_mcp_registry_contract() -> str:
    read_tools = [tool.name for tool in TOOL_REGISTRY if not tool.write]
    write_tools = [tool.name for tool in TOOL_REGISTRY if tool.write]
    metadata = {
        tool.name: {
            "description": tool.description,
            "requiredScope": tool.required_scope,
            "write": tool.write,
            "requiresHumanApproval": tool.requires_human_approval,
            "tenantScoped": tool.tenant_scoped,
            "executionMode": tool.execution_mode,
            "approvalBoundary": tool.approval_boundary,
            "inputSchemaVersion": tool.input_schema_version,
            "limits": {"maxItems": tool.max_items, "maxBytes": tool.max_bytes},
            "idempotent": tool.idempotent,
            "logsInputOutputHashes": tool.logs_input_output_hashes,
        }
        for tool in TOOL_REGISTRY
    }
    read_tools_json = json.dumps(read_tools, ensure_ascii=False)
    write_tools_json = json.dumps(write_tools, ensure_ascii=False)
    metadata_json = json.dumps(metadata, ensure_ascii=False, indent=2)
    return (
        "// Este arquivo é gerado por apps/api/scripts/generate_mcp_registry_contract.py.\n"
        "// Não edite manualmente; altere TOOL_REGISTRY e regenere o contrato.\n\n"
        f"export const MCP_READ_TOOLS = {read_tools_json} as const;\n\n"
        f"export const MCP_WRITE_TOOLS = {write_tools_json} as const;\n\n"
        "export const MCP_TOOL_METADATA = "
        f"{metadata_json} as const;\n"
    )
