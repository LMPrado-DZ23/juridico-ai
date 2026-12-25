import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "admin_empresa" }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    profile: { id: "sintetico", full_name: "Pessoa Teste", role: { name: state.role } },
    isAuthenticated: true,
    loading: false,
    isAdmin: false,
    permissions: ["settings.view"],
  }),
}));
vi.mock("@/hooks/use-feature-flags", () => ({ useFeatureFlags: () => ({ data: {} }) }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ clear: vi.fn() }) }));
vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: "/dashboard" }),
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
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signOut: vi.fn() } } }));
vi.mock("@/components/feedback/OfflineBanner", () => ({ OfflineBanner: () => null }));
import { SidebarLayout } from "../src/components/layout/SidebarLayout";

afterEach(cleanup);
describe("navegação das chaves", () => {
  it("mostra o link ao papel exato e o oculta dos demais", () => {
    state.role = "admin_empresa";
    const view = render(<SidebarLayout>Conteúdo</SidebarLayout>);
    expect(screen.getByRole("link", { name: "Chaves próprias de IA" }).getAttribute("href")).toBe(
      "/configuracoes/chaves-ia",
    );
    state.role = "SUPER_ADMIN";
    view.rerender(<SidebarLayout>Conteúdo atualizado</SidebarLayout>);
    expect(screen.queryByRole("link", { name: "Chaves próprias de IA" })).toBeNull();
  });
});
