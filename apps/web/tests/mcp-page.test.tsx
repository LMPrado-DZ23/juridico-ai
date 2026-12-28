import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiRequestMock, MockApiClientError } = vi.hoisted(() => {
  class HoistedApiClientError extends Error {
    readonly kind: string;

    constructor(kind: string, message = "erro sintético") {
      super(message);
      this.kind = kind;
    }
  }
  return { apiRequestMock: vi.fn(), MockApiClientError: HoistedApiClientError };
});

vi.mock("../src/services/api-client", () => ({
  apiRequest: apiRequestMock,
  ApiClientError: MockApiClientError,
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    loading: false,
    profile: { id: "user-a", company_id: "tenant-a" },
    permissions: ["mcp:read", "casos:read", "casos:write"],
  }),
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
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("expõe o estado de carregamento enquanto consulta o contrato", () => {
    apiRequestMock.mockReturnValueOnce(new Promise(() => undefined));

    render(<McpCentralPage />);

    expect(screen.getByText("Carregando conexões e permissões MCP…")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Recarregando dados da Central MCP" }),
    ).toBeDisabled();
    expect(screen.getByText("Recarregando…")).toBeInTheDocument();
  });

  it("expõe sem permissão quando o overview é recusado", async () => {
    apiRequestMock.mockRejectedValueOnce(new MockApiClientError("forbidden"));

    render(<McpCentralPage />);

    expect(await screen.findByText("Sem permissão para o MCP")).toBeInTheDocument();
    expect(screen.getByText(/Nenhuma conexão, URL ou status é exibido/)).toBeInTheDocument();
  });

  it("permite recuperar o overview depois de uma falha transitória", async () => {
    apiRequestMock
      .mockRejectedValueOnce(new MockApiClientError("server"))
      .mockResolvedValueOnce(overview);

    render(<McpCentralPage />);

    expect(await screen.findByText("Serviço MCP indisponível")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Recarregar dados da Central MCP" }));

    expect(await screen.findByText("confirmado pelo contrato da API")).toBeInTheDocument();
  });

  it("expõe vazio e bloqueia a execução quando não há ferramentas concedidas", async () => {
    apiRequestMock.mockResolvedValueOnce({
      ...overview,
      configured: false,
      baseUrl: null,
      tested: false,
      tools: [],
    });

    render(<McpCentralPage />);

    expect(
      (
        await screen.findAllByText(
          "Nenhuma ferramenta de leitura foi concedida pelo servidor nesta sessão.",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Executar com a sessão atual" })).toBeDisabled();
  });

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

  it.each([
    ["unauthorized", "Sessão expirada"],
    ["not_found", "Processo não encontrado"],
    ["conflict", "Conflito de estado"],
    ["validation", "Dados inválidos"],
    ["rate_limited", "Limite temporário atingido"],
    ["server", "Serviço MCP indisponível"],
    ["offline", "MCP não acessível"],
    ["invalid_response", "Contrato MCP inválido"],
  ] as const)("expõe o estado operacional %s com título específico", async (kind, title) => {
    apiRequestMock
      .mockResolvedValueOnce(overview)
      .mockRejectedValueOnce(new MockApiClientError(kind));

    render(<McpCentralPage />);
    const caseInput = await screen.findByLabelText("ID do processo");
    fireEvent.change(caseInput, { target: { value: "11111111-1111-4111-8111-111111111111" } });
    fireEvent.click(screen.getByRole("button", { name: "Executar com a sessão atual" }));

    expect(await screen.findByText(title)).toBeInTheDocument();
  });

  it("impede duplo envio enquanto a chamada operacional está pendente", async () => {
    let resolveOperation!: (value: unknown) => void;
    const pendingOperation = new Promise((resolve) => {
      resolveOperation = resolve;
    });
    apiRequestMock.mockResolvedValueOnce(overview).mockReturnValueOnce(pendingOperation);

    render(<McpCentralPage />);
    const caseInput = await screen.findByLabelText("ID do processo");
    fireEvent.change(caseInput, { target: { value: "11111111-1111-4111-8111-111111111111" } });
    const executeButton = screen.getByRole("button", { name: "Executar com a sessão atual" });
    fireEvent.click(executeButton);
    fireEvent.click(executeButton);

    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledTimes(2));
    expect(executeButton).toBeDisabled();

    resolveOperation({
      operation_id: "33333333-3333-4333-8333-333333333333",
      tool: "consultar_processo",
      status: "SUCCEEDED",
      replayed: false,
      input_hash: "a".repeat(64),
      output_hash: "b".repeat(64),
      result: { case: { id: "11111111-1111-4111-8111-111111111111" } },
    });
    await screen.findByText("Operação concluída pela API autenticada.");
  });
});
