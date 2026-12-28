import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => vi.fn());
const online = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-auth", () => ({ useAuth: auth }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: online }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

import { ProgramSettingsPage as SettingsPage } from "@/routes/configuracoes/index";
import { Route as ProfileRoute } from "@/routes/perfil";
import { Route as IARoute } from "@/routes/ia/index";
import { Route as AuditRoute } from "@/routes/auditoria/index";

vi.mock("@/modules/audit/pages/AuditPage", () => ({
  AuditPage: () => <p>Trilha de auditoria</p>,
}));

describe("PC17 administração", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("não mostra pessoas enquanto a sessão é validada", () => {
    auth.mockReturnValue({ loading: true });
    render(<SettingsPage />);
    expect(screen.getByRole("status")).toHaveTextContent("Validando");
    expect(screen.queryByText("Acesso da sessão")).not.toBeInTheDocument();
  });

  it("nega acesso sem a permissão administrativa", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      permissions: [],
      isAdmin: false,
    });
    render(<SettingsPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("não possui acesso");
    expect(screen.queryByText("Acesso da sessão")).not.toBeInTheDocument();
  });

  it("mostra somente o acesso da sessão e informa indisponibilidade offline", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      permissions: ["settings.view"],
      isAdmin: false,
      profile: { role: { name: "Papel sintético" } },
    });
    online.mockReturnValue(false);
    render(<SettingsPage />);
    expect(screen.getByText("Papel sintético", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Sem conexão")).toBeInTheDocument();
    expect(screen.getByText("Gestão de pessoas indisponível")).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Inteligência artificial" }), {
      button: 0,
    });
    expect(screen.getByText("Administração de IA indisponível")).toBeInTheDocument();
  });
});

describe("PC17 acesso às áreas", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("nega a central de IA quando falta a permissão específica", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      permissions: ["settings.view"],
      isAdmin: false,
    });
    const Page = IARoute.options.component!;
    render(<Page />);
    expect(screen.getByRole("alert")).toHaveTextContent("central de IA");
    expect(screen.queryByText("Sofia Enterprise")).not.toBeInTheDocument();
  });

  it("protege a trilha e permite consulta apenas após validação", () => {
    auth.mockReturnValue({ loading: true });
    const Page = AuditRoute.options.component!;
    const view = render(<Page />);
    expect(screen.queryByText("Trilha de auditoria")).not.toBeInTheDocument();
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      permissions: ["settings.view"],
      isAdmin: false,
    });
    view.rerender(<Page />);
    expect(screen.getByText("Trilha de auditoria")).toBeInTheDocument();
  });

  it("não exibe dados de perfil quando a identidade falha", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      hasProfileError: true,
      permissions: ["settings.view"],
      isAdmin: false,
    });
    const Page = ProfileRoute.options.component!;
    render(<Page />);
    expect(screen.getByRole("alert")).toHaveTextContent("confirmar a identidade");
    expect(screen.queryByText("Identidade da sessão")).not.toBeInTheDocument();
  });
});

describe("PC17 perfil e ajuda", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("permite ao usuário autenticado consultar o próprio perfil sem acesso administrativo", () => {
    auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      permissions: [],
      isAdmin: false,
      user: { email: "pessoa@example.test" },
      profile: null,
    });
    online.mockReturnValue(true);
    const Page = ProfileRoute.options.component!;
    render(<Page />);
    expect(screen.getByText("Meu perfil")).toBeInTheDocument();
    expect(screen.getByText("pessoa@example.test")).toBeInTheDocument();
  });

  it("não exibe o perfil sem sessão", () => {
    auth.mockReturnValue({ loading: false, isAuthenticated: false });
    const Page = ProfileRoute.options.component!;
    render(<Page />);
    expect(screen.getByRole("alert")).toHaveTextContent("Entre para consultar");
    expect(screen.queryByText("Meu perfil")).not.toBeInTheDocument();
  });
});
