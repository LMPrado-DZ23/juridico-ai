import { describe, expect, it, vi } from "vitest";

const apiRequestMock = vi.hoisted(() => vi.fn());
vi.mock("../src/services/api-client", () => ({ apiRequest: apiRequestMock }));

import {
  McpOperationFormRequestSchema,
  McpOperationResponseSchema,
} from "../src/modules/mcp/contracts/mcp";
import { executeMcpOperation } from "../src/modules/mcp/services/mcp-service";
import corpus from "../../../packages/contracts/fixtures/mcp-contract-corpus.json";

const CASE_ID = "11111111-1111-4111-8111-111111111111";
const IDEMPOTENCY_KEY = "22222222-2222-4222-8222-222222222222";

describe("serviço de execução MCP", () => {
  it("mantém o corpus sintético alinhado entre UI e payload da API", async () => {
    apiRequestMock.mockResolvedValue({
      operation_id: "33333333-3333-4333-8333-333333333333",
      tool: "consultar_processo",
      status: "SUCCEEDED",
      replayed: false,
      input_hash: "a".repeat(64),
      output_hash: "b".repeat(64),
      result: { case: { id: CASE_ID } },
    });

    for (const item of corpus.valid) {
      const request = McpOperationFormRequestSchema.parse({
        tool: item.tool,
        input: item.uiInput,
        idempotencyKey: corpus.idempotencyKey,
      });
      await executeMcpOperation(request);
      expect(apiRequestMock).toHaveBeenLastCalledWith(
        "/api/v1/mcp/executar",
        expect.objectContaining({
          body: {
            tool: item.tool,
            input: item.apiInput,
            idempotencyKey: corpus.idempotencyKey,
          },
        }),
      );
    }

    for (const item of corpus.invalid) {
      expect(() =>
        McpOperationFormRequestSchema.parse({
          tool: item.tool,
          input: item.uiInput,
          idempotencyKey: corpus.idempotencyKey,
        }),
      ).toThrow();
    }
  });

  it("transforma a entrada da UI no payload snake_case aceito pela API", async () => {
    const response = {
      operation_id: "33333333-3333-4333-8333-333333333333",
      tool: "consultar_processo",
      status: "SUCCEEDED",
      replayed: false,
      input_hash: "a".repeat(64),
      output_hash: "b".repeat(64),
      result: { case: { id: CASE_ID, title: "Caso sintético" } },
    };
    apiRequestMock.mockResolvedValueOnce(response);

    await expect(
      executeMcpOperation({
        tool: "consultar_processo",
        input: { kind: "consulta", case_id: CASE_ID },
        idempotencyKey: IDEMPOTENCY_KEY,
      }),
    ).resolves.toEqual(response);

    expect(apiRequestMock).toHaveBeenCalledWith("/api/v1/mcp/executar", {
      method: "POST",
      body: {
        tool: "consultar_processo",
        input: { case_id: CASE_ID },
        idempotencyKey: IDEMPOTENCY_KEY,
      },
      schema: expect.anything(),
    });
  });

  it("mantém a mesma chave em uma atualização para permitir replay seguro", async () => {
    const firstResponse = {
      operation_id: "33333333-3333-4333-8333-333333333333",
      tool: "atualizar_processo",
      status: "SUCCEEDED",
      replayed: false,
      input_hash: "a".repeat(64),
      output_hash: "b".repeat(64),
      result: { case: { id: CASE_ID, status: "active" } },
    };
    const replayResponse = { ...firstResponse, replayed: true };
    apiRequestMock.mockResolvedValueOnce(firstResponse).mockResolvedValueOnce(replayResponse);

    const request = {
      tool: "atualizar_processo" as const,
      input: { kind: "atualizacao" as const, case_id: CASE_ID, patch: { status: "active" } },
      idempotencyKey: IDEMPOTENCY_KEY,
    };
    const first = await executeMcpOperation(request);
    const second = await executeMcpOperation(request);

    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(second.operation_id).toBe(first.operation_id);
    expect(second.input_hash).toBe(first.input_hash);
    expect(second.output_hash).toBe(first.output_hash);
    expect(apiRequestMock).toHaveBeenCalledTimes(2);
    expect(apiRequestMock.mock.calls[0]?.[0]).toBe("/api/v1/mcp/executar");
    expect(apiRequestMock.mock.calls[1]?.[1].body.idempotencyKey).toBe(IDEMPOTENCY_KEY);
    expect(apiRequestMock.mock.calls[1]?.[1].body.input).toEqual({
      case_id: CASE_ID,
      patch: { status: "active" },
    });
  });

  it("rejeita tenant e campos desconhecidos antes da chamada", () => {
    expect(
      McpOperationFormRequestSchema.safeParse({
        tool: "consultar_processo",
        input: { kind: "consulta", case_id: CASE_ID, tenant_id: "tenant-forcado" },
        idempotencyKey: IDEMPOTENCY_KEY,
      }).success,
    ).toBe(false);
    expect(
      McpOperationFormRequestSchema.safeParse({
        tool: "atualizar_processo",
        input: {
          kind: "atualizacao",
          case_id: CASE_ID,
          patch: { status: "active", tenant_id: "tenant-forcado" },
        },
        idempotencyKey: IDEMPOTENCY_KEY,
      }).success,
    ).toBe(false);
    expect(
      McpOperationFormRequestSchema.safeParse({
        tool: "consultar_processo",
        input: { kind: "atualizacao", case_id: CASE_ID, patch: { status: "active" } },
        idempotencyKey: IDEMPOTENCY_KEY,
      }).success,
    ).toBe(false);
  });

  it("valida o envelope de resposta e rejeita hashes inválidos", () => {
    const valid = {
      operation_id: "33333333-3333-4333-8333-333333333333",
      tool: "consultar_processo",
      status: "SUCCEEDED",
      replayed: false,
      input_hash: "a".repeat(64),
      output_hash: "b".repeat(64),
      result: { case: {} },
    };
    expect(McpOperationResponseSchema.safeParse(valid).success).toBe(true);
    expect(McpOperationResponseSchema.safeParse({ ...valid, output_hash: "curto" }).success).toBe(
      false,
    );
    expect(
      McpOperationResponseSchema.safeParse({ ...valid, input_hash: "A".repeat(64) }).success,
    ).toBe(false);
    expect(McpOperationResponseSchema.safeParse({ ...valid, input_hash: undefined }).success).toBe(
      false,
    );
  });
});
