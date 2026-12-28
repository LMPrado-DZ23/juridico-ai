import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarLayout } from "../src/components/layout/SidebarLayout";

const rota = vi.hoisted(() => ({
  pathname: "/processos",
  navigate: vi.fn(),
  admin: true,
  loading: false,
  authenticated: true,
  profileError: false,
  permissions: [] as string[],
}));

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: rota.pathname }),
  useNavigate: () => rota.navigate,
  Link: ({
    to,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
  }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("../src/hooks/use-auth", () => ({
  useAuth: () => ({
    profile: { id: "usuario-sintetico", full_name: "Usuário de teste", role: { name: "ADMIN" } },
    isAuthenticated: rota.authenticated,
    hasProfileError: rota.profileError,
    permissions: rota.permissions,
    loading: rota.loading,
    isAdmin: rota.admin,
  }),
}));
vi.mock("../src/hooks/use-feature-flags", () => ({ useFeatureFlags: () => ({ data: {} }) }));
vi.mock("../src/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: vi.fn() } },
}));

describe("PC-12 montagem do SidebarLayout", () => {
  let client: QueryClient;
  const layout = () => (
    <QueryClientProvider client={client}>
      <SidebarLayout>
        <main id="conteudo-principal">Conteúdo de teste</main>
      </SidebarLayout>
    </QueryClientProvider>
  );

  beforeEach(() => {
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    rota.pathname = "/processos";
    rota.admin = true;
    rota.loading = false;
    rota.authenticated = true;
    rota.profileError = false;
    rota.permissions = [];
    rota.navigate.mockClear();
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
  });

  afterEach(() => {
    cleanup();
    client.clear();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("monta o aviso na rota de processos com serviço remoto e preserva o conteúdo", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.exemplo.test");
    render(layout());
    expect(await screen.findByText("Você está sem conexão de rede.")).toBeVisible();
    expect(screen.getByText("Conteúdo de teste")).toBeVisible();
  });

  it("atualiza o aviso ao navegar com serviço de loopback", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    const view = render(layout());
    expect(screen.queryByText("Você está sem conexão de rede.")).not.toBeInTheDocument();
    rota.pathname = "/pecas-juridicas";
    view.rerender(layout());
    expect(screen.queryByText("Você está sem conexão de rede.")).not.toBeInTheDocument();
    rota.pathname = "/jurisprudencia";
    view.rerender(layout());
    expect(await screen.findByText("Você está sem conexão de rede.")).toBeVisible();
    rota.pathname = "/processos/caso-sintetico";
    view.rerender(layout());
    await waitFor(() =>
      expect(screen.queryByText("Você está sem conexão de rede.")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Conteúdo de teste")).toBeVisible();
  });
  it("não navega para módulo sem permissão e informa busca sem resultado", () => {
    rota.admin = false;
    rota.permissions = ["process.view"];
    render(layout());
    const input = screen.getByRole("searchbox", { name: "Buscar nos módulos disponíveis" });
    fireEvent.change(input, { target: { value: "config" } });
    fireEvent.submit(input.closest("form")!);
    expect(rota.navigate).not.toHaveBeenCalled();
    expect(screen.getByText(/Nenhum módulo disponível corresponde à busca/)).toBeVisible();
    fireEvent.change(input, { target: { value: "processo" } });
    fireEvent.submit(input.closest("form")!);
    expect(rota.navigate).toHaveBeenCalledWith({ to: "/processos" });
  });
  it.each([
    ["auditoria", "/auditoria"],
    ["auditoria de processos", "/auditoria"],
    ["audit", "/auditoria"],
    ["ia", "/ia"],
    ["visão geral", "/dashboard"],
    ["configurações", "/configuracoes"],
    ["petições", "/pecas-juridicas"],
  ])("busca por palavras e acentos: %s", (termo, destino) => {
    render(layout());
    const input = screen.getByRole("searchbox", { name: "Buscar nos módulos disponíveis" });
    fireEvent.change(input, { target: { value: termo } });
    fireEvent.submit(input.closest("form")!);
    expect(rota.navigate).toHaveBeenCalledWith({ to: destino });
  });

  it.each([
    [true, false, "Carregando suas permissões"],
    [false, true, "Não foi possível confirmar seu acesso"],
  ])("informa quando permissões ainda não estão disponíveis", (loading, error, message) => {
    rota.loading = loading;
    rota.profileError = error;
    render(layout());
    const input = screen.getByRole("searchbox", { name: "Buscar nos módulos disponíveis" });
    fireEvent.change(input, { target: { value: "processo" } });
    fireEvent.submit(input.closest("form")!);
    expect(rota.navigate).not.toHaveBeenCalled();
    expect(screen.getByText(new RegExp(message))).toBeVisible();
  });

  it("preserva foco no link quando a busca atualiza a barra", () => {
    render(layout());
    const link = screen.getByRole("link", { name: "Processos" });
    link.focus();
    const input = screen.getByRole("searchbox", { name: "Buscar nos módulos disponíveis" });
    fireEvent.change(input, { target: { value: "auditoria" } });
    expect(link).toHaveFocus();
    expect(screen.getByRole("link", { name: "Processos" })).toBe(link);
  });
});
