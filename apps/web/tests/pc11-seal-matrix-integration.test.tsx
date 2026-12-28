import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const request = vi.hoisted(() => vi.fn());
vi.mock("@/services/api-client", () => ({ apiRequest: request }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => true }));

import { EvidenceMatrixTab } from "@/modules/legal-process/components/EvidenceMatrixTab";

const clients: QueryClient[] = [];
afterEach(() => {
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
  request.mockReset();
});

function renderMatrix() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  clients.push(client);
  render(
    <QueryClientProvider client={client}>
      <EvidenceMatrixTab processId="caso-sintetico" />
    </QueryClientProvider>,
  );
}

describe("selos na matriz com resposta sintética", () => {
  it("associa os rótulos aos campos de citação e expõe os títulos de seção", () => {
    request.mockReturnValue(new Promise(() => {}));
    renderMatrix();
    for (const label of [
      "Fonte da citação",
      "Página",
      "Versão",
      "Trecho",
      "Data de referência",
      "Natureza do direito",
    ]) {
      const element = screen.getByText(label, { selector: "label" }) as HTMLLabelElement;
      expect(element.control).toBeInTheDocument();
      expect((element.control as HTMLInputElement | HTMLTextAreaElement).labels).toContain(element);
    }
    for (const name of [
      "Matriz alegação × prova",
      "Validar citação (RQ-05)",
      "Pesquisa autorizada",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeVisible();
    }
  });
  it("exibe a citação bloqueante sem liberar exportação ou criar navegação de folha", async () => {
    request.mockResolvedValue({
      alegacoes: [],
      provas: [],
      celulas: [],
      autos_incompletos: null,
      citacoes: [{ id: "c1", texto: "Trecho sintético", estado: "INEXISTENTE", fonte: null }],
    });
    renderMatrix();
    const trecho = await screen.findByText("Trecho sintético");
    const card = trecho.parentElement!;
    expect(within(card).getByText("INEXISTENTE")).toBeVisible();
    expect(within(card).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText(/Exportação bloqueada: 1 condição/)).toBeVisible();
  });

  it("mantém bloqueio quando não há citações retornadas", async () => {
    request.mockResolvedValue({ alegacoes: [], provas: [], celulas: [], autos_incompletos: null });
    renderMatrix();
    expect(await screen.findByText(/Exportação bloqueada: o validador não informou/)).toBeVisible();
    expect(
      screen.queryByText("Nenhuma condição bloqueante nas citações retornadas."),
    ).not.toBeInTheDocument();
  });
});
