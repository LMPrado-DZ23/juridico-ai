import { describe, expect, it } from "vitest";
import {
  ApprovalQueueSchema,
  HumanDecisionResponseSchema,
  StoredSessionSchema,
} from "@dz23/contracts";
import {
  MCP_READ_TOOLS,
  MCP_TOOL_METADATA,
  MCP_WRITE_TOOLS,
  McpOperationRequestSchema,
  McpToolNameSchema,
  McpToolSchema,
} from "@/contracts";
import {
  McpBaseUrlSchema,
  McpOperationResponseSchema,
  McpOverviewSchema,
} from "@/modules/mcp/contracts/mcp";

describe("contratos compartilhados web/mobile", () => {
  it("aceita uma sessão sintética no formato comum", () => {
    expect(
      StoredSessionSchema.safeParse({
        accessToken: "token-sintetico",
        expiresAt: "2099-01-01T00:00:00.000Z",
      }).success,
    ).toBe(true);
  });

  it("rejeita fila sem minuta_id e decisão sem evidência obrigatória", () => {
    expect(ApprovalQueueSchema.safeParse([{ titulo: "sem id" }]).success).toBe(false);
    expect(
      HumanDecisionResponseSchema.safeParse({
        status: "aprovado",
        decision_id: "decisao-sintetica",
      }).success,
    ).toBe(false);
  });

  it("mantém chamadas MCP operacionais sem tenant no payload", () => {
    expect(
      McpOperationRequestSchema.safeParse({
        tool: "atualizar_processo",
        input: { case_id: "caso-sintetico" },
        idempotencyKey: "idempotencia-sintetica",
      }).success,
    ).toBe(true);
    expect(
      McpOperationRequestSchema.safeParse({
        tool: "criar_rascunho",
        input: { processoId: "processo-sintetico" },
        idempotencyKey: "idempotencia-sintetica",
        tenantId: "tenant-forcado",
      }).success,
    ).toBe(false);
    expect(MCP_READ_TOOLS).toHaveLength(1);
    expect(MCP_WRITE_TOOLS).toHaveLength(1);
    expect(MCP_TOOL_METADATA.consultar_processo.requiredScope).toBe("casos:read");
    expect(MCP_TOOL_METADATA.atualizar_processo.requiredScope).toBe("casos:write");
  });

  it("rejeita a matriz de ferramentas MCP planejadas como capacidade operacional", () => {
    const plannedTools = [
      "casos.consultar",
      "buscar_processos",
      "listar_documentos",
      "ler_pagina",
      "buscar_evidencias",
      "consultar_matriz_provas",
      "buscar_legislacao",
      "buscar_precedentes",
      "validar_citacao",
      "consultar_debate",
      "minutas.solicitar_aprovacao",
      "iniciar_debate",
      "cancelar_debate",
      "criar_rascunho",
      "solicitar_aprovacao",
    ];

    for (const tool of plannedTools) {
      expect(McpToolNameSchema.safeParse(tool).success, tool).toBe(false);
      expect(
        McpOperationRequestSchema.safeParse({
          tool,
          input: {},
          idempotencyKey: "idempotencia-sintetica",
        }).success,
        tool,
      ).toBe(false);
    }
  });

  it("exige origem de tenant autenticada no overview MCP", () => {
    const valid = McpOverviewSchema.safeParse({
      configured: true,
      baseUrl: "https://mcp.example.test",
      tested: true,
      lastTestAt: "2099-01-01T00:00:00.000Z",
      tenantSource: "IDENTIDADE_AUTENTICADA",
      tools: [],
      connections: [],
      history: [],
    });
    const forged = McpOverviewSchema.safeParse({
      configured: true,
      baseUrl: "https://mcp.example.test",
      tested: true,
      lastTestAt: "2099-01-01T00:00:00.000Z",
      tenantSource: "PAYLOAD_DA_IA",
      tools: [],
      connections: [],
      history: [],
    });

    expect(valid.success).toBe(true);
    expect(forged.success).toBe(false);
    expect(McpBaseUrlSchema.safeParse("http://mcp.example.test").success).toBe(false);
    expect(McpBaseUrlSchema.safeParse("http://localhost:8000/api/v1/mcp").success).toBe(true);
  });

  it("exige descriptor MCP operacional, tenant-scoped e com fronteira humana", () => {
    const base = {
      name: "atualizar_processo",
      description: "Atualiza campos permitidos de um processo da empresa da identidade.",
      required_scope: "casos:write",
      write: true,
      requires_human_approval: false,
      kind: "ESCRITA_CONTROLADA",
      executionMode: "OPERACIONAL",
      tenantScoped: true,
      approvalBoundary: "HUMANO_AUTENTICADO",
      scopes: ["casos:write"],
      inputSchemaVersion: "1",
      limits: { maxItems: 1, maxBytes: 100_000 },
      idempotent: true,
      logsInputOutputHashes: true,
    } as const;

    expect(McpToolSchema.safeParse(base).success).toBe(true);
    expect(McpToolSchema.safeParse({ ...base, tenantScoped: false }).success).toBe(false);
    expect(
      McpToolSchema.safeParse({
        ...base,
        name: "consultar_processo",
        scopes: ["casos:read"],
      }).success,
    ).toBe(false);
    expect(McpToolSchema.safeParse({ ...base, name: "criar_rascunho" }).success).toBe(false);
  });

  it("aceita resposta operacional com hash e marca replay", () => {
    expect(
      McpOperationResponseSchema.safeParse({
        operation_id: "11111111-1111-4111-8111-111111111111",
        tool: "consultar_processo",
        status: "SUCCEEDED",
        replayed: true,
        input_hash: "a".repeat(64),
        output_hash: "b".repeat(64),
        result: { case: { id: "caso-sintetico" } },
      }).success,
    ).toBe(true);
  });
});
