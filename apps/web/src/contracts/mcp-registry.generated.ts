// Este arquivo é gerado por apps/api/scripts/generate_mcp_registry_contract.py.
// Não edite manualmente; altere TOOL_REGISTRY e regenere o contrato.

export const MCP_READ_TOOLS = ["consultar_processo"] as const;

export const MCP_WRITE_TOOLS = ["atualizar_processo"] as const;

export const MCP_TOOL_METADATA = {
  "consultar_processo": {
    "description": "Consulta um processo da empresa da identidade.",
    "requiredScope": "casos:read",
    "write": false,
    "requiresHumanApproval": false,
    "tenantScoped": true
  },
  "atualizar_processo": {
    "description": "Atualiza campos permitidos de um processo da empresa da identidade.",
    "requiredScope": "casos:write",
    "write": true,
    "requiresHumanApproval": false,
    "tenantScoped": true
  }
} as const;
