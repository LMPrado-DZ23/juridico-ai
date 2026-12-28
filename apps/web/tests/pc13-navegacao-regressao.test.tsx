import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SidebarLayout } from "../src/components/layout/SidebarLayout";
import { ProgramScopeBoundary } from "../src/components/layout/ProgramScopeBoundary";
import { resolveProductSurface } from "../src/lib/program-scope";

const state = vi.hoisted(() => ({ pathname: "/", role: "ADMIN", navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: state.pathname }),
  useNavigate: () => state.navigate,
  Link: ({
    to,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("../src/hooks/use-auth", () => ({
  useAuth: () => ({
    profile: { id: "usuario", full_name: "Usuário sintético", role: { name: state.role } },
    isAuthenticated: true,
    permissions: [],
    loading: false,
    isAdmin: state.role === "ADMIN",
  }),
}));
vi.mock("../src/hooks/use-feature-flags", () => ({ useFeatureFlags: () => ({ data: {} }) }));
vi.mock("../src/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: vi.fn() } },
}));

const clients: QueryClient[] = [];
function mount(surface: "pc" | "web") {
  vi.stubEnv("VITE_PRODUCT_SURFACE", surface);
  const client = new QueryClient();
  clients.push(client);
  return render(
    <QueryClientProvider client={client}>
      <SidebarLayout>
        <ProgramScopeBoundary pathname={state.pathname} surface={resolveProductSurface(surface)}>
          <p>Conteúdo da rota</p>
        </ProgramScopeBoundary>
      </SidebarLayout>
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
  vi.unstubAllEnvs();
  state.pathname = "/";
  state.role = "ADMIN";
  state.navigate.mockClear();
});

describe("PC13 navegação integrada", () => {
  it("retorna ao perfil do cliente sem sair da navegação do router", () => {
    render(
      <ProgramScopeBoundary pathname="/marketplace" surface="pc" isPortal canOpenProfile>
        <p>Conteúdo restrito</p>
      </ProgramScopeBoundary>,
    );
    expect(screen.getByRole("link", { name: "Ir para meu perfil" })).toHaveAttribute(
      "href",
      "/perfil",
    );
    expect(
      screen.queryByRole("link", { name: "Ir para o centro de trabalho" }),
    ).not.toBeInTheDocument();
  });

  it("oferece acesso público ao cliente sem permissão de perfil", () => {
    render(
      <ProgramScopeBoundary pathname="/marketplace" surface="pc" isPortal>
        <p>Conteúdo restrito</p>
      </ProgramScopeBoundary>,
    );
    expect(screen.getByRole("link", { name: "Consultar privacidade do portal" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  it.each(["/privacidade", "/termos"])("preserva acesso ao documento público %s no PC", (path) => {
    state.pathname = path;
    mount("pc");
    expect(screen.getByText("Conteúdo da rota")).toBeVisible();
    expect(screen.queryByText("Em planejamento")).not.toBeInTheDocument();
  });
  it("mantém navegação e retorno acessível ao abrir a raiz na superfície PC", () => {
    mount("pc");
    expect(screen.getByRole("navigation", { name: "Menu principal" })).toBeVisible();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Em planejamento" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Ir para o centro de trabalho" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
    expect(screen.queryByText("Conteúdo da rota")).not.toBeInTheDocument();
  });

  it("oculta notificações do portal em PC e preserva o acesso na Web", () => {
    state.pathname = "/dashboard";
    state.role = "CLIENTE_PORTAL";
    const view = mount("pc");
    expect(
      screen.queryByRole("button", { name: "Notificações do portal do cliente" }),
    ).not.toBeInTheDocument();
    view.unmount();
    mount("web");
    fireEvent.click(screen.getByRole("button", { name: "Notificações do portal do cliente" }));
    expect(state.navigate).toHaveBeenCalledWith({ to: "/portal-cliente/notificacoes" });
  });
});
