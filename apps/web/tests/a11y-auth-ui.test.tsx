import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";

const mocks = vi.hoisted(() => ({
  search: {} as { token?: string; saida?: string },
  navigate: vi.fn(),
  getSession: vi.fn(),
  signUp: vi.fn(),
  signIn: vi.fn(),
  getUser: vi.fn(),
  signal: new AbortController().signal,
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => () => ({}),
  useNavigate: () => mocks.navigate,
  useSearch: () => mocks.search,
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
vi.mock("@/services/auth/legacy-token", () => ({ getLegacyTokenUser: mocks.getUser }));
vi.mock("@/integrations/supabase/client", () => ({
  legacySessionSignal: () => mocks.signal,
  clearLegacyAuthMemory: vi.fn(),
  supabase: {
    auth: {
      getSession: mocks.getSession,
      getUser: mocks.getUser,
      signUp: mocks.signUp,
      signInWithPassword: mocks.signIn,
      mfa: {
        getAuthenticatorAssuranceLevel: async () => ({
          data: { currentLevel: "aal1", nextLevel: "aal1" },
          error: null,
        }),
      },
    },
  },
}));
vi.mock("@/integrations/google", () => ({ googleOAuth: { startLogin: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.search = {};
  mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
});
afterEach(cleanup);

describe("acessibilidade de autenticação", () => {
  it("anuncia a verificação e identifica controles de senha sem ícones na árvore acessível", async () => {
    let finish!: (value: unknown) => void;
    mocks.getSession.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const { container } = render(<LoginPage />);
    expect(screen.getByRole("status").textContent).toContain("Verificando");
    expect(
      (screen.getByRole("button", { name: "Entrar com senha e 2FA" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    finish({ data: { session: null }, error: null });
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
    const toggle = screen.getByRole("button", { name: "Mostrar senha" });
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Mostrar senha" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(container.querySelectorAll('svg:not([aria-hidden="true"])').length).toBe(0);
  });

  it("foca a mensagem de convite sem oferecer cadastro", () => {
    mocks.search = { token: "synthetic-invite" };
    render(<RegisterPage />);
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "Convite indisponível" }),
    );
    expect(screen.getByRole("status").textContent).toContain("não pode ser validado");
    expect(screen.queryByRole("button", { name: "Criar Minha Conta" })).toBeNull();
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("foca a confirmação ao trocar de tela após cadastro", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<RegisterPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    for (const [label, value] of [
      ["Nome completo", "Pessoa Sintética"],
      ["E-mail", "teste@example.test"],
      ["Senha", "synthetic-password"],
      ["Confirmar Senha", "synthetic-password"],
    ] as const)
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Criar Minha Conta" }));
    const heading = await screen.findByRole("heading", { name: "Confirme seu e-mail" });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(screen.getByRole("status").textContent).toContain("confirmação");
  });
});
