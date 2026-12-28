import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-auth", () => ({ useAuth: auth }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => true }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

import { Route } from "@/routes/perfil";

describe("PC-CI R01 — identidade própria em /perfil", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("exibe a identidade da sessão sem exigir settings.view e atualiza ao trocar de usuário", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      hasProfileError: false,
      permissions: [],
      isAdmin: false,
      user: { email: "primeira@example.test" },
      profile: { role: { name: "Advogado" } },
    });
    const Page = Route.options.component!;
    const view = render(<Page />);
    expect(screen.getByText("primeira@example.test")).toBeInTheDocument();
    expect(screen.getByText("Advogado")).toBeInTheDocument();

    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      hasProfileError: false,
      permissions: [],
      user: { email: "segunda@example.test" },
      profile: { role: { name: "Estagiário" } },
    });
    view.rerender(<Page />);
    expect(screen.getByText("segunda@example.test")).toBeInTheDocument();
    expect(screen.getByText("Estagiário")).toBeInTheDocument();
    expect(screen.queryByText("primeira@example.test")).not.toBeInTheDocument();
    expect(screen.queryByText("Advogado")).not.toBeInTheDocument();
  });

  it("remove dados da sessão anterior ao perder autenticação", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: { email: "sessao@example.test" },
      profile: { role: { name: "Advogado" } },
    });
    const Page = Route.options.component!;
    const view = render(<Page />);
    expect(screen.getByText("sessao@example.test")).toBeInTheDocument();

    auth.mockReturnValue({ loading: false, isAuthenticated: false });
    view.rerender(<Page />);
    expect(screen.getByRole("alert")).toHaveTextContent("Entre para consultar seu perfil");
    expect(screen.queryByText("sessao@example.test")).not.toBeInTheDocument();
    expect(screen.queryByText("Identidade da sessão")).not.toBeInTheDocument();
  });

  it("oculta dados residuais enquanto valida ou quando o perfil é inválido", () => {
    auth.mockReturnValue({
      loading: true,
      isAuthenticated: true,
      user: { email: "residual@example.test" },
      profile: { role: { name: "Advogado" } },
    });
    const Page = Route.options.component!;
    const view = render(<Page />);
    expect(screen.getByRole("status")).toHaveTextContent("Validando");
    expect(screen.queryByText("residual@example.test")).not.toBeInTheDocument();

    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      hasProfileError: true,
      permissions: ["settings.view"],
      user: { email: "residual@example.test" },
      profile: { role: { name: "Advogado" } },
    });
    view.rerender(<Page />);
    expect(screen.getByRole("alert")).toHaveTextContent("confirmar a identidade");
    expect(screen.queryByText("residual@example.test")).not.toBeInTheDocument();
    expect(screen.queryByText("Identidade da sessão")).not.toBeInTheDocument();
  });
});
