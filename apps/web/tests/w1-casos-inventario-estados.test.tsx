import { QueryClient, QueryClientProvider, onlineManager } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InventoryTab } from "@/modules/legal-process/components/InventoryTab";
import { ApiClientError, apiRequest } from "@/services/api-client";

vi.mock("@/services/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api-client")>()),
  apiRequest: vi.fn(),
}));

const inventario = {
  arquivos: [{ nome: "arquivo-sintetico.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 }],
  paginas: { pendente: 0, processando: 0, pronta: 1, falhou: 0, ilegivel: 0 },
  completude: {
    arquivos_contabilizados: 1,
    arquivos_total: 1,
    paginas_contabilizadas: 1,
    paginas_total: 1,
  },
};

function montar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(
    <QueryClientProvider client={client}>
      <InventoryTab processId="caso-sintetico" userId="usuario-a" companyId="empresa-a" />
    </QueryClientProvider>,
  );
  return client;
}

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.mocked(apiRequest).mockReset();
});

describe("lista de arquivos do inventário", () => {
  it.each([
    ["falhou", "1 arquivo(s) com falha."],
    ["ilegivel", "1 arquivo(s) ilegível(is)."],
  ] as const)(
    "não declara ausência de pendências para arquivo %s sem páginas",
    async (status, mensagem) => {
      vi.mocked(apiRequest).mockResolvedValue({
        arquivos: [
          {
            nome: "autos.pdf",
            aceito: 0,
            enumerado: 0,
            falhou: status === "falhou" ? 1 : 0,
            ilegivel: status === "ilegivel" ? 1 : 0,
          },
        ],
        paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
        completude: {
          arquivos_contabilizados: 1,
          arquivos_total: 1,
          paginas_contabilizadas: 0,
          paginas_total: 0,
        },
      });
      montar();
      expect(await screen.findByText("Autos incompletos")).toBeInTheDocument();
      expect(screen.getByText(mensagem)).toBeInTheDocument();
      expect(screen.queryByText("Sem pendências no inventário")).not.toBeInTheDocument();
    },
  );

  it("informa ausência de pendências com arquivo enumerado e páginas prontas", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      ...inventario,
      arquivos: [{ nome: "autos.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 }],
    });
    montar();
    expect(await screen.findByText("Sem pendências no inventário")).toBeInTheDocument();
    expect(screen.queryByText("Autos incompletos")).not.toBeInTheDocument();
  });

  it("exige nova autorização ao remontar com a mesma identidade e cache existente", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: Infinity } },
    });
    let negar!: (reason: Error) => void;
    const consultaPendente = new Promise<never>((_, reject) => {
      negar = reject;
    });
    vi.mocked(apiRequest).mockResolvedValueOnce(inventario).mockReturnValueOnce(consultaPendente);
    const tela = () => (
      <QueryClientProvider client={client}>
        <InventoryTab processId="caso-sintetico" userId="usuario-a" companyId="empresa-a" />
      </QueryClientProvider>
    );
    const primeira = render(tela());
    await screen.findByText("arquivo-sintetico.pdf");
    primeira.unmount();
    expect(client.getQueryData(["inventario", "usuario-a", "empresa-a", "caso-sintetico"])).toEqual(
      inventario,
    );

    render(tela());
    expect(screen.queryByText("arquivo-sintetico.pdf")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
    negar(new ApiClientError("forbidden", "Acesso negado"));
    expect(await screen.findByText("Acesso ao inventário não permitido")).toBeInTheDocument();
    expect(screen.queryByText("arquivo-sintetico.pdf")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    client.clear();
  });
  it("separa o cache ao trocar usuário ou empresa e bloqueia identidade ausente", async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce(inventario)
      .mockResolvedValueOnce({
        ...inventario,
        arquivos: [{ ...inventario.arquivos[0], nome: "outro.pdf" }],
      });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    const tela = (userId: string | null, companyId: string | null) => (
      <QueryClientProvider client={client}>
        <InventoryTab processId="caso-sintetico" userId={userId} companyId={companyId} />
      </QueryClientProvider>
    );
    const view = render(tela("usuario-a", "empresa-a"));
    await screen.findByText("arquivo-sintetico.pdf");
    view.rerender(tela("usuario-b", "empresa-b"));
    expect(screen.queryByText("arquivo-sintetico.pdf")).not.toBeInTheDocument();
    await screen.findByText("outro.pdf");
    view.rerender(tela(null, null));
    expect(screen.queryByText("outro.pdf")).not.toBeInTheDocument();
    expect(screen.getByText("Identidade indisponível")).toBeInTheDocument();
    expect(client.getQueryData(["inventario", "usuario-a", "empresa-a", "caso-sintetico"])).toEqual(
      inventario,
    );
  });

  it("oculta dados já carregados ao perder conexão e recupera após reconexão", async () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "onLine");
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    try {
      vi.mocked(apiRequest).mockResolvedValue(inventario);
      montar();
      await screen.findByText("arquivo-sintetico.pdf");
      Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
      fireEvent(window, new Event("offline"));
      expect(screen.queryByText("arquivo-sintetico.pdf")).not.toBeInTheDocument();
      expect(screen.getByText("Sem conexão com o serviço de inventário")).toBeInTheDocument();
      Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
      fireEvent(window, new Event("online"));
      await screen.findByText("arquivo-sintetico.pdf");
    } finally {
      if (original) Object.defineProperty(navigator, "onLine", original);
      else Reflect.deleteProperty(navigator, "onLine");
    }
  });

  it("preserva nomes repetidos em tabelas roláveis acessíveis", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      ...inventario,
      arquivos: [inventario.arquivos[0], { ...inventario.arquivos[0], enumerado: 0, falhou: 1 }],
      completude: { ...inventario.completude, arquivos_total: 2, arquivos_contabilizados: 2 },
    });
    montar();
    expect(await screen.findAllByText("arquivo-sintetico.pdf")).toHaveLength(2);
    const areas = screen.getAllByLabelText("Tabela de dados com rolagem horizontal");
    expect(areas).toHaveLength(2);
    areas.forEach((area) => expect(area).toHaveAttribute("tabindex", "0"));
    expect(screen.getAllByRole("table")).toHaveLength(2);
  });
  it("anuncia carregamento e exibe a resposta tipada do inventário", async () => {
    vi.mocked(apiRequest).mockResolvedValue(inventario);
    montar();
    expect(screen.getByRole("status", { name: "Consultando inventário" })).toBeInTheDocument();
    expect(await screen.findByText("arquivo-sintetico.pdf")).toBeInTheDocument();
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/casos/caso-sintetico/inventario", {
      schema: expect.anything(),
      signal: expect.any(AbortSignal),
      sensitive: true,
      expectedUserId: "usuario-a",
      headers: { "X-Expected-Company-Id": "empresa-a" },
    });
  });

  it("oculta arquivos e contadores após uma atualização proibida", async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce(inventario)
      .mockRejectedValueOnce(new ApiClientError("forbidden", "Acesso negado"));
    montar();
    await screen.findByText("arquivo-sintetico.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Atualizar inventário" }));
    expect(await screen.findByText("Acesso ao inventário não permitido")).toBeInTheDocument();
    expect(screen.queryByText("arquivo-sintetico.pdf")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar novamente" })).not.toBeInTheDocument();
  });

  it("permite recuperar de falha de rede sem mostrar dados antigos", async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce(inventario)
      .mockRejectedValueOnce(new ApiClientError("offline", "Sem conexão"))
      .mockResolvedValueOnce(inventario);
    montar();
    await screen.findByText("arquivo-sintetico.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Atualizar inventário" }));
    expect(await screen.findByText("Sem conexão com o serviço de inventário")).toBeInTheDocument();
    expect(screen.queryByText("arquivo-sintetico.pdf")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("arquivo-sintetico.pdf")).toBeInTheDocument();
  });

  it("informa inventário vazio sem declarar autos completos", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      arquivos: [],
      paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 0,
        arquivos_total: 0,
        paginas_contabilizadas: 0,
        paginas_total: 0,
      },
    });
    montar();
    expect(await screen.findByText("Inventário vazio")).toBeInTheDocument();
    expect(screen.queryByText("Sem pendências no inventário")).not.toBeInTheDocument();
  });

  it("informa consulta pausada offline sem deixar o carregamento indefinido", async () => {
    onlineManager.setOnline(false);
    montar();
    await waitFor(() =>
      expect(screen.getByText("Sem conexão com o serviço de inventário")).toBeInTheDocument(),
    );
    expect(screen.queryByText("Consultando inventário…")).not.toBeInTheDocument();
    expect(apiRequest).not.toHaveBeenCalled();
  });
});
