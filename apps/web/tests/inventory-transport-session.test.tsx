import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  controller: new AbortController(),
  getSession: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: auth.getSession } },
  legacySessionSignal: () => auth.controller.signal,
}));
import { InventoryTab } from "@/modules/legal-process/components/InventoryTab";

const vazio = {
  arquivos: [],
  paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
  completude: {
    arquivos_contabilizados: 0,
    arquivos_total: 0,
    paginas_contabilizadas: 0,
    paginas_total: 0,
  },
};

function sessao(id: string) {
  return { data: { session: { user: { id }, access_token: `synthetic-${id}` } }, error: null };
}

beforeEach(() => {
  auth.controller = new AbortController();
  auth.getSession.mockReset().mockResolvedValue(sessao("usuario-b"));
  vi.stubEnv("VITE_SUPABASE_URL", "https://auth.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("transporte do inventário por sessão", () => {
  it("recusa identidade antiga antes de enviar uma requisição", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const client = new QueryClient();
    const tela = (userId: string, companyId: string) => (
      <QueryClientProvider client={client}>
        <InventoryTab processId="caso" userId={userId} companyId={companyId} />
      </QueryClientProvider>
    );
    const view = render(tela("usuario-a", "empresa-a"));
    await screen.findByText("Não foi possível consultar o inventário");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(client.getQueryData(["inventario", "usuario-a", "empresa-a", "caso"])).toBeUndefined();
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(vazio), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    view.rerender(tela("usuario-b", "empresa-b"));
    await screen.findByText("Inventário vazio");
    const [, options] = fetchMock.mock.calls[0]!;
    expect(options.credentials).toBe("omit");
    const headers = new Headers(options.headers);
    expect(headers.get("Authorization")).toBe("Bearer synthetic-usuario-b");
    expect(headers.get("X-Expected-Company-Id")).toBe("empresa-b");
    client.clear();
  });

  it("descarta a leitura tardia ao trocar a sessão", async () => {
    auth.getSession.mockResolvedValueOnce(sessao("usuario-a"));
    let finish!: (value: unknown) => void;
    const json = vi.fn().mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "Content-Type": "application/json" }),
        json,
      }),
    );
    const client = new QueryClient();
    const view = render(
      <QueryClientProvider client={client}>
        <InventoryTab processId="caso" userId="usuario-a" companyId="empresa-a" />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(json).toHaveBeenCalledOnce());
    auth.controller.abort();
    auth.controller = new AbortController();
    view.rerender(
      <QueryClientProvider client={client}>
        <InventoryTab processId="caso" userId={null} companyId={null} />
      </QueryClientProvider>,
    );
    finish(vazio);
    await screen.findByText("Identidade indisponível");
    await waitFor(() => expect(client.isFetching()).toBe(0));
    expect(client.getQueryData(["inventario", "usuario-a", "empresa-a", "caso"])).toBeUndefined();
    expect(screen.queryByText("Inventário vazio")).not.toBeInTheDocument();
    client.clear();
  });
});
