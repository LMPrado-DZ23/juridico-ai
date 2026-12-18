import { describe, expect, it } from "vitest";
import {
  ApprovalQueueSchema,
  HumanDecisionResponseSchema,
  StoredSessionSchema,
} from "@dz23/contracts";
import { McpOperationRequestSchema, McpToolSchema } from "@/contracts";
import { McpOverviewSchema } from "@/modules/mcp/contracts/mcp";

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
        tool: "criar_rascunho",
        input: { processoId: "processo-sintetico" },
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
  });

  it("exige descriptor MCP operacional, tenant-scoped e com fronteira humana", () => {
    const base = {
      name: "criar_rascunho",
      kind: "ESCRITA_CONTROLADA",
      executionMode: "OPERACIONAL",
      tenantScoped: true,
      approvalBoundary: "HUMANO_AUTENTICADO",
      scopes: ["minutas:write"],
      inputSchemaVersion: "1",
      limits: { maxItems: 1, maxBytes: 100_000 },
      idempotent: true,
      logsInputOutputHashes: true,
    } as const;

    expect(McpToolSchema.safeParse(base).success).toBe(true);
    expect(McpToolSchema.safeParse({ ...base, tenantScoped: false }).success).toBe(false);
  });
});
