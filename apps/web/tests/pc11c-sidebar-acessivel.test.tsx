import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SidebarLayout } from "../src/components/layout/SidebarLayout";

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: "/processos" }),
  useNavigate: () => vi.fn(),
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
    profile: { id: "usuario", full_name: "Usuário de teste", role: { name: "ADMIN" } },
    isAuthenticated: true,
    permissions: [],
    loading: false,
    isAdmin: true,
  }),
}));
vi.mock("../src/hooks/use-feature-flags", () => ({ useFeatureFlags: () => ({ data: {} }) }));
const dispositivo = vi.hoisted(() => ({ mobile: false }));
vi.mock("../src/hooks/use-mobile", () => ({ useIsMobile: () => dispositivo.mobile }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: vi.fn() } },
}));

afterEach(() => {
  cleanup();
  dispositivo.mobile = false;
});

describe("navegação real do programa", () => {
  it("mantém nomes acessíveis e grupos ao recolher o menu", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const view = render(
      <QueryClientProvider client={client}>
        <SidebarLayout>
          <p>Conteúdo de teste</p>
        </SidebarLayout>
      </QueryClientProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Menu principal" });
    expect(nav.querySelectorAll("section[aria-label]").length).toBeGreaterThan(0);
    const links = Array.from(nav.querySelectorAll("a"))
      .map((link) => link.textContent?.trim())
      .filter(Boolean);
    fireEvent.click(screen.getByRole("button", { name: "Recolher menu lateral" }));
    const collapsedNav = screen.getByRole("navigation", { name: "Menu principal" });
    expect(screen.getByRole("button", { name: "Expandir menu lateral" })).toHaveFocus();
    for (const nome of links) {
      expect(
        Array.from(collapsedNav.querySelectorAll("a")).some(
          (link) => link.getAttribute("aria-label") === nome,
        ),
      ).toBe(true);
    }
    view.unmount();
    client.clear();
  });
  it("nomeia o diálogo móvel e devolve foco ao acionador", async () => {
    dispositivo.mobile = true;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <SidebarLayout>
          <p>Conteúdo</p>
        </SidebarLayout>
      </QueryClientProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Abrir menu de navegação" });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Menu de navegação" });
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(trigger).toHaveFocus());
    client.clear();
  });
});
