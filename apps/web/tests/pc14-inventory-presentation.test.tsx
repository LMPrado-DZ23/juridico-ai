import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InventoryTab } from "@/modules/legal-process/components/InventoryTab";

const request = vi.hoisted(() => vi.fn());
vi.mock("@/services/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api-client")>()),
  apiRequest: request,
}));

const clientes: QueryClient[] = [];

function renderInventario() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  clientes.push(client);
  return render(
    <QueryClientProvider client={client}>
      <InventoryTab
        processId="caso-sintetico"
        userId="usuario-sintetico"
        companyId="empresa-sintetica"
      />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  clientes.splice(0).forEach((client) => client.clear());
  request.mockReset();
});

describe("Apresentação do inventário PC14", () => {
  it("distingue estados de arquivos e contagens globais de páginas", async () => {
    request.mockResolvedValue({
      arquivos: [
        { nome: "inicial.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 },
        { nome: "anexo.pdf", aceito: 0, enumerado: 0, falhou: 0, ilegivel: 1 },
        { nome: "outro.pdf", aceito: 1, enumerado: 0, falhou: 0, ilegivel: 0 },
        { nome: "falha.pdf", aceito: 0, enumerado: 0, falhou: 1, ilegivel: 0 },
      ],
      paginas: { pendente: 1, processando: 1, pronta: 2, falhou: 1, ilegivel: 1 },
      completude: {
        arquivos_contabilizados: 3,
        arquivos_total: 4,
        paginas_contabilizadas: 4,
        paginas_total: 6,
      },
    });
    renderInventario();
    const arquivos = await screen.findByRole("region", { name: "Arquivos do inventário" });
    expect(within(arquivos).getByText("Enumerado")).toBeVisible();
    expect(within(arquivos).getByText("Ilegível")).toBeVisible();
    expect(within(arquivos).getByText("Aceito")).toBeVisible();
    expect(within(arquivos).getByText("Falhou")).toBeVisible();
    expect(screen.getByText("Autos incompletos")).toBeVisible();
    const paginas = screen.getByRole("region", { name: "Estados das páginas" });
    expect(within(paginas).getByText("Em processamento")).toBeVisible();
    expect(within(paginas).getByText("Prontas").nextElementSibling).toHaveTextContent("2");
    expect(screen.queryByText("Sem pendências no inventário")).not.toBeInTheDocument();
  });

  it("não apresenta o inventário vazio como autos completos", async () => {
    request.mockResolvedValue({
      arquivos: [],
      paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 0,
        arquivos_total: 0,
        paginas_contabilizadas: 0,
        paginas_total: 0,
      },
    });
    renderInventario();
    expect(await screen.findByText("Inventário vazio")).toBeVisible();
    expect(screen.getByText("Nenhum arquivo retornado pelo inventário.")).toBeVisible();
    expect(screen.queryByText("Sem pendências no inventário")).not.toBeInTheDocument();
  });
});
