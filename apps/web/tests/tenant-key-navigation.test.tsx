import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "admin_empresa" }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "usuario-sintetico" },
    profile: { company_id: "empresa-sintetica", role: { name: state.role } },
    isAuthenticated: true,
    loading: false,
    hasProfileError: false,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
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
import { AdminAiKeyPanel } from "../src/modules/ai-keys/AdminAiKeyPanel";

afterEach(cleanup);
describe("navegação das chaves", () => {
  it("mostra o link ao papel exato e o oculta dos demais", () => {
    state.role = "admin_empresa";
    const view = render(<AdminAiKeyPanel />);
    expect(
      screen.getByRole("link", { name: "Consultar gerenciamento de chaves" }).getAttribute("href"),
    ).toBe("/configuracoes/chaves-ia");
    state.role = "SUPER_ADMIN";
    view.rerender(<AdminAiKeyPanel />);
    expect(screen.queryByRole("link", { name: "Consultar gerenciamento de chaves" })).toBeNull();
  });
});
