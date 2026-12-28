import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { apiRequest } from "../src/services/api-client";
import { origemDoServico } from "../src/components/feedback/online-feature-path";
import { ProcessAgentWidget } from "../src/modules/ai/agents/process/components/ProcessAgentWidget";
import { EvidenceMatrixTab } from "../src/modules/legal-process/components/EvidenceMatrixTab";
import { textoDaInterface } from "./pc12-conteudo-visivel";
import { termosProibidosNoTexto } from "./pc12-termos-proibidos";

const mocks = vi.hoisted(() => ({ session: vi.fn(), online: vi.fn() }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.session } },
}));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: mocks.online }));

describe("PC-12 regressões funcionais", () => {
  let client: QueryClient;
  const resposta = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });
  const montarMatriz = () =>
    render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab processId="caso-sintetico" />
      </QueryClientProvider>,
    );

  beforeEach(() => {
    client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mocks.session.mockResolvedValue({ data: { session: null }, error: null });
    mocks.online.mockReturnValue(true);
    vi.stubEnv("VITE_API_BASE_URL", "");
    onlineManager.setOnline(true);
  });

  afterEach(() => {
    cleanup();
    client.clear();
    onlineManager.setOnline(true);
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("R01 apresenta a situação da Sofia sem termos de implementação", () => {
    const { container } = render(<ProcessAgentWidget processId="caso-sintetico" />);
    expect(screen.getByText(/A análise do caso ainda não está disponível/)).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
    expect(textoDaInterface(container)).not.toMatch(/FastAPI/i);
  });

  it("R02 consulta a API local mesmo sem rede externa", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    mocks.online.mockReturnValue(false);
    onlineManager.setOnline(false);
    const fetchMock = vi.fn().mockResolvedValue(
      resposta({
        alegacoes: [{ id: "a", texto: "Alegação sintética" }],
        provas: [],
        celulas: [],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    montarMatriz();
    expect(await screen.findByText("Alegação sintética")).toBeVisible();
    expect(fetchMock).toHaveBeenCalled();
    expect(screen.queryByText("Matriz indisponível sem conexão")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buscar" })).toBeEnabled();
  });

  it("R02 informa falta de rede quando o serviço é remoto", () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.exemplo.test");
    mocks.online.mockReturnValue(false);
    onlineManager.setOnline(false);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    montarMatriz();
    expect(screen.getByText("Matriz indisponível sem conexão")).toBeVisible();
    expect(
      screen.getByText("A conexão está indisponível. Nenhuma consulta foi iniciada."),
    ).toBeVisible();
    expect(
      screen.queryByText(/Nenhum dado é exibido sem retorno do servidor/),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buscar" })).toBeDisabled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([true, false])("não consulta com base relativa inválida, rede %s", (online) => {
    vi.stubEnv("VITE_API_BASE_URL", "/api");
    mocks.online.mockReturnValue(online);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    montarMatriz();
    expect(screen.getByText("Serviço de consulta indisponível")).toBeVisible();
    expect(screen.getByText(/A configuração do serviço de consulta é inválida/)).toBeVisible();
    expect(screen.queryByText("Matriz indisponível sem conexão")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buscar" })).toBeDisabled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [403, "Matriz indisponível", "Você não tem permissão para consultar estes dados."],
    [401, "Matriz indisponível", "Sua sessão precisa ser renovada. Entre novamente."],
  ] as const)(
    "R03 apresenta o estado específico para HTTP %s",
    async (status, titulo, mensagem) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta({}, status)));
      montarMatriz();
      const aviso = await screen.findByRole("alert");
      expect(within(aviso).getByText(titulo)).toBeVisible();
      expect(
        within(aviso).getByText(status === 403 ? "Acesso não permitido" : "Sessão expirada"),
      ).toBeVisible();
      expect(within(aviso).getByText(mensagem)).toBeVisible();
    },
  );

  it.each([
    [401, "sessão", "Pesquisa indisponível"],
    [403, "acesso", "Pesquisa indisponível"],
  ] as const)("anuncia HTTP %s também nas ações de %s", async (status, _tipo, titulo) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementation(async (url: string) =>
          url.includes("/matriz-provas")
            ? resposta({ alegacoes: [], provas: [], celulas: [] })
            : resposta({}, status),
        ),
    );
    montarMatriz();
    await screen.findByText("Nenhuma alegação ou prova classificada para este processo.");
    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));
    const aviso = await screen.findByRole("alert");
    expect(within(aviso).getByText(titulo)).toBeVisible();
  });

  it.each([
    ["http://localhost:8000", true, "loopback", true],
    ["http://127.0.0.1:8000", true, "loopback", true],
    ["http://localhost:8000", false, "indeterminada", false],
    ["http://127.0.0.2:8000", true, "indeterminada", false],
    ["http://[::1]:8000", true, "indeterminada", false],
    ["http://0.0.0.0:8000", true, "indeterminada", false],
    ["http://api.exemplo.test", true, "indeterminada", false],
    ["https://api.exemplo.test", false, "remota", true],
    ["https://localhost:8000", false, "loopback", true],
  ] as const)(
    "alinha %s com o cliente HTTP em desenvolvimento %s",
    async (base, dev, origem, aceita) => {
      vi.stubEnv("VITE_API_BASE_URL", base);
      vi.stubEnv("DEV", dev);
      const fetchMock = vi.fn().mockResolvedValue(resposta({}));
      vi.stubGlobal("fetch", fetchMock);
      expect(origemDoServico(base, "http://localhost:5173")).toBe(origem);
      const consulta = apiRequest("/api/teste", { schema: z.object({}) });
      if (aceita) {
        await expect(consulta).resolves.toEqual({});
        expect(fetchMock).toHaveBeenCalled();
      } else {
        await expect(consulta).rejects.toMatchObject({ kind: "validation" });
        expect(fetchMock).not.toHaveBeenCalled();
      }
    },
  );

  it.each([
    [
      { alegacoes: [{ id: "a", texto: "Alegação sintética" }], provas: [] },
      "Alegação sintética",
      "Nenhuma prova classificada para estas alegações.",
    ],
    [
      { alegacoes: [], provas: [{ id: "p", titulo: "Prova sintética" }] },
      "Prova sintética",
      "Nenhuma alegação classificada para estas provas.",
    ],
  ] as const)(
    "R04 preserva dados de uma categoria quando a outra está vazia",
    async (dados, item, aviso) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta({ ...dados, celulas: [] })));
      montarMatriz();
      expect(await screen.findByText(item)).toBeVisible();
      expect(screen.getByText(aviso)).toBeVisible();
      const estado = screen.getByText(aviso).closest('[role="status"]');
      expect(estado).toHaveClass("rounded-lg", "border", "border-dashed", "bg-muted/20");
      expect(estado).toContainElement(screen.getByText(item));
      expect(
        screen.queryByText("Nenhuma alegação ou prova classificada para este processo."),
      ).not.toBeInTheDocument();
    },
  );

  it("R04 mantém o estado vazio quando ambas as categorias estão vazias", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(resposta({ alegacoes: [], provas: [], celulas: [] })),
    );
    montarMatriz();
    expect(
      await screen.findByText("Nenhuma alegação ou prova classificada para este processo."),
    ).toBeVisible();
    expect(
      screen
        .getByText("Nenhuma alegação ou prova classificada para este processo.")
        .closest('[role="status"]'),
    ).toHaveClass("rounded-lg", "border", "border-dashed", "bg-muted/20");
  });
});
