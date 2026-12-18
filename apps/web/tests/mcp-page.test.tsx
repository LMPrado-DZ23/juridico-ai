import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { apiRequestMock, MockApiClientError } = vi.hoisted(() => {
  class HoistedApiClientError extends Error {
    readonly kind = "forbidden" as const;
  }
  return { apiRequestMock: vi.fn(), MockApiClientError: HoistedApiClientError };
});

vi.mock("../src/services/api-client", () => ({
  apiRequest: apiRequestMock,
  ApiClientError: MockApiClientError,
}));

import { McpCentralPage } from "../src/modules/mcp/pages/McpCentralPage";

const overview = {
  configured: true,
  baseUrl: "https://mcp.example.test/api/v1/mcp",
  tested: true,
  lastTestAt: "2099-01-01T00:00:00.000Z",
  tenantSource: "IDENTIDADE_AUTENTICADA",
  tools: [
    {
      name: "consultar_processo",
      kind: "LEITURA",
      executionMode: "OPERACIONAL",
      tenantScoped: true,
      approvalBoundary: "HUMANO_AUTENTICADO",
      scopes: ["casos:read"],
      inputSchemaVersion: "1",
      limits: { maxItems: 1, maxBytes: 100_000 },
      idempotent: true,
      logsInputOutputHashes: true,
    },
  ],
  connections: [],
  history: [],
};

describe("Central MCP", () => {
  it("executa consulta real do contrato e exibe o resultado validado", async () => {
    apiRequestMock.mockResolvedValueOnce(overview).mockResolvedValueOnce({
      operation_id: "33333333-3333-4333-8333-333333333333",
      tool: "consultar_processo",
      status: "SUCCEEDED",
      replayed: false,
      input_hash: "a".repeat(64),
      output_hash: "b".repeat(64),
      result: { case: { id: "11111111-1111-4111-8111-111111111111" } },
    });

    render(<McpCentralPage />);
    const caseInput = await screen.findByLabelText("ID do processo");
    fireEvent.change(caseInput, { target: { value: "11111111-1111-4111-8111-111111111111" } });
    fireEvent.click(screen.getByRole("button", { name: "Executar com a sessão atual" }));

    await waitFor(() =>
      expect(screen.getByText("Operação concluída pela API autenticada.")).toBeInTheDocument(),
    );
    expect(screen.getByText("33333333-3333-4333-8333-333333333333")).toBeInTheDocument();
    expect(apiRequestMock.mock.calls[1]?.[1].body).toMatchObject({
      tool: "consultar_processo",
      input: { case_id: "11111111-1111-4111-8111-111111111111" },
    });
  });
});
