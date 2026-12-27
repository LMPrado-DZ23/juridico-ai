import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClientError } from "../src/services/api-client";

const getSessionMock = vi.hoisted(() => vi.fn());
const unsubscribeMock = vi.hoisted(() => vi.fn());
const onAuthStateChangeMock = vi.hoisted(() => vi.fn());
const signal = vi.hoisted(() => new AbortController().signal);

vi.mock("../src/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "usuario-sintetico" },
    profile: { id: "usuario-sintetico", company_id: "empresa-sintetica" },
    loading: false,
    hasProfileError: false,
    isAuthenticated: true,
  }),
}));

vi.mock("../src/integrations/supabase/client", () => ({
  legacySessionSignal: () => signal,
  supabase: {
    auth: { getSession: getSessionMock, onAuthStateChange: onAuthStateChangeMock },
  },
}));

vi.mock("@tanstack/react-router", () => ({
  useParams: () => ({ processId: "caso-malformado-sintetico" }),
  useSearch: () => ({}),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a href="/processos">{children}</a>,
}));

// Exercita o contrato HTTP no teste sem liberar o contrato em produção.
vi.mock("../src/modules/legal-process/services/process-service", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("../src/modules/legal-process/services/process-service")>();
  return { ...original, processService: original.createProcessService({ contractApproved: true }) };
});

import { ProcessDetailsPage } from "../src/modules/legal-process/pages/ProcessDetailsPage";

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

describe("validação da resposta antes de renderizar a ficha do processo", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.invalid");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValue({
      data: { session: { user: { id: "usuario-sintetico" }, access_token: "token-sintetico" } },
      error: null,
    });
    onAuthStateChangeMock.mockReturnValue({
      data: { subscription: { unsubscribe: unsubscribeMock } },
    });
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, retryDelay: 0, gcTime: 0 } },
    });
  });

  afterEach(() => {
    queryClient.clear();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("mostra erro e não renderiza campos de uma resposta HTTP 200 inválida", async () => {
    const fetchMock = vi.fn().mockImplementation(async () =>
      jsonResponse({
        title: "TÍTULO QUE NÃO PODE SER EXIBIDO",
        status: "active",
        created_at: "2026-01-01T00:00:00Z",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <QueryClientProvider client={queryClient}>
        <ProcessDetailsPage />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Detalhes indisponíveis" })).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar os dados deste caso.",
    );
    expect(screen.queryByText("TÍTULO QUE NÃO PODE SER EXIBIDO")).not.toBeInTheDocument();
    const queryError = queryClient.getQueryState([
      "process",
      "usuario-sintetico",
      "empresa-sintetica",
      "caso-malformado-sintetico",
    ])?.error;
    expect(queryError).toBeInstanceOf(ApiClientError);
    expect(queryError).toMatchObject({ kind: "invalid_response" });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/casos/caso-malformado-sintetico",
      expect.objectContaining({ method: "GET" }),
    );
  });
});
