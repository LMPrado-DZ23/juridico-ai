import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../src/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("../src/hooks/use-feature-flags", () => ({ useFeatureFlags: () => ({ data: {} }) }));
vi.mock("../src/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ clear: vi.fn() }) }));
vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: "/dashboard" }),
  useNavigate: () => mocks.navigate,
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
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: vi.fn() } },
}));
vi.mock("../src/components/feedback/OfflineBanner", () => ({ OfflineBanner: () => null }));

import { SidebarLayout } from "../src/components/layout/SidebarLayout";

describe("Busca do shell", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  function renderShell(permissions: string[], hasProfileError = false) {
    mocks.auth.mockReturnValue({
      profile: null,
      isAuthenticated: true,
      loading: false,
      isAdmin: false,
      permissions,
      hasProfileError,
    });
    render(
      <SidebarLayout>
        <p>Conteúdo</p>
      </SidebarLayout>,
    );
  }

  function search(value: string) {
    const input = screen.getByRole("textbox", { name: "Buscar nos módulos disponíveis" });
    fireEvent.change(input, { target: { value } });
    fireEvent.submit(input.closest("form")!);
  }

  it("não navega para módulo oculto por falta de permissão e anuncia a ausência", () => {
    renderShell(["process.view"]);
    search("auditoria");
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(screen.getByText(/Nenhum módulo disponível/)).toHaveAttribute("role", "status");
  });

  it("navega para um módulo autorizado", () => {
    renderShell(["process.view"]);
    search("processos");
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/processos" });
  });

  it("falha fechado quando a validação do perfil falha", () => {
    renderShell(["settings.view"], true);
    search("auditoria");
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
