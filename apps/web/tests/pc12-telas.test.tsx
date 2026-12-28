import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LegalDraftsPage from "../src/modules/legal-documents/pages/LegalDraftsPage";
import { EvidenceMatrixTab } from "../src/modules/legal-process/components/EvidenceMatrixTab";
import { InventoryTab } from "../src/modules/legal-process/components/InventoryTab";
import { ProcessDetailsPage } from "../src/modules/legal-process/pages/ProcessDetailsPage";
import { usaInternet } from "../src/components/feedback/online-feature-path";
import { termosProibidosNoTexto } from "./pc12-termos-proibidos";
import { textoDaInterface } from "./pc12-conteudo-visivel";

const mocks = vi.hoisted(() => ({ session: vi.fn(), online: vi.fn() }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.session } },
  legacySessionSignal: () => new AbortController().signal,
}));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "usuario-sintetico" },
    profile: { id: "usuario-sintetico", company_id: "empresa-sintetica" },
    loading: false,
    hasProfileError: false,
    isAuthenticated: true,
    permissions: [],
    isAdmin: false,
  }),
}));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: mocks.online }));
vi.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@tanstack/react-router", () => ({
  useParams: () => ({ processId: "caso-sintetico" }),
  useSearch: () => ({}),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a href="/processos">{children}</a>,
}));

describe("PC-12 nas telas", () => {
  let client: QueryClient;
  beforeEach(() => {
    client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mocks.session.mockResolvedValue({ data: { session: null }, error: null });
    mocks.online.mockReturnValue(true);
    vi.stubEnv("VITE_SUPABASE_URL", "https://auth.exemplo.test");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "synthetic-public-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        async () =>
          new Response(JSON.stringify({ detail: "backend: falha interna" }), {
            status: 500,
            headers: { "content-type": "application/json" },
          }),
      ),
    );
  });

  afterEach(() => {
    cleanup();
    client.clear();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("apresenta minutas e fila em linguagem clara", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { container, rerender } = render(<LegalDraftsPage />, { wrapper });
    expect(screen.getByRole("heading", { name: "Minutas jurídicas" })).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
    rerender(<LegalDraftsPage initialTab="fila" />);
    expect(screen.getByRole("heading", { name: "Fila de aprovação" })).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("apresenta falta de conexão na matriz sem mensagem genérica", () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.exemplo.test");
    mocks.online.mockReturnValue(false);
    const { container } = render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab processId="caso-sintetico" />
      </QueryClientProvider>,
    );
    expect(screen.getByText("Matriz indisponível sem conexão")).toBeVisible();
    expect(
      screen.getByText("A conexão está indisponível. Nenhuma consulta foi iniciada."),
    ).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("distingue falha de conexão do serviço na matriz", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Falha interna")));
    const { container } = render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab processId="caso-sintetico" />
      </QueryClientProvider>,
    );
    expect(
      await screen.findByText("Não foi possível conectar ao serviço. Tente novamente."),
    ).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("informa identidade indisponível sem consultar o inventário", () => {
    render(
      <QueryClientProvider client={client}>
        <InventoryTab processId="caso-sintetico" userId={null} companyId={null} />
      </QueryClientProvider>,
    );
    expect(screen.getByText("Identidade indisponível")).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("protege a mensagem de falha do inventário", async () => {
    mocks.session.mockResolvedValue({
      data: {
        session: { access_token: "synthetic-test-token", user: { id: "usuario-sintetico" } },
      },
      error: null,
    });
    const { container } = render(
      <QueryClientProvider client={client}>
        <InventoryTab
          processId="caso-sintetico"
          userId="usuario-sintetico"
          companyId="empresa-sintetica"
        />
      </QueryClientProvider>,
    );
    await screen.findByRole("alert");
    expect(fetch).toHaveBeenCalled();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("protege a mensagem de falha da ficha do caso", async () => {
    const { container } = render(
      <QueryClientProvider client={client}>
        <ProcessDetailsPage />
      </QueryClientProvider>,
    );
    await screen.findByRole("heading", { name: "Detalhes indisponíveis" });
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("restringe o aviso global às funções que usam internet", () => {
    expect(usaInternet("/jurisprudencia", "http://localhost:8000")).toBe(true);
    expect(usaInternet("/processos/caso-sintetico", "http://localhost:8000")).toBe(false);
    expect(usaInternet("/pecas-juridicas", "https://api.exemplo.test")).toBe(true);
  });
});
