import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { LEGACY_SESSION_INVALIDATED, verifyLegacySession } from "@/services/auth/legacy-session";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  search: {} as { token?: string; saida?: string },
  signUp: vi.fn(),
  signIn: vi.fn(),
  getUser: vi.fn(),
  getSession: vi.fn(),
  clear: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => () => ({}),
  useNavigate: () => mocks.navigate,
  useSearch: () => mocks.search,
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
const stableSignal = new AbortController().signal;
vi.mock("@/services/auth/legacy-token", () => ({ getLegacyTokenUser: mocks.getUser }));
vi.mock("@/integrations/supabase/client", () => ({
  legacySessionSignal: () => stableSignal,
  clearLegacyAuthMemory: mocks.clear,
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
  mocks.getUser.mockResolvedValue({ data: { user: { id: "synthetic" } }, error: null });
});
afterEach(cleanup);

function fillRegistration() {
  fireEvent.change(screen.getByLabelText("Nome completo"), {
    target: { value: "Pessoa Sintética" },
  });
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "teste@example.test" } });
  fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "synthetic-password" } });
  fireEvent.change(screen.getByLabelText("Confirmar Senha"), {
    target: { value: "synthetic-password" },
  });
}

describe("cadastro e sessão", () => {
  it.each(["login", "cadastro"] as const)(
    "não navega após invalidação global durante a revalidação inicial de %s",
    async (page) => {
      let resolveUser!: (value: unknown) => void;
      mocks.getSession.mockResolvedValue({
        data: { session: { access_token: "token-a", user: { id: "synthetic" } } },
        error: null,
      });
      mocks.getUser.mockReturnValueOnce(
        new Promise((resolve) => {
          resolveUser = resolve;
        }),
      );
      render(page === "login" ? <LoginPage /> : <RegisterPage />);
      await waitFor(() => expect(mocks.getUser).toHaveBeenCalled());
      window.dispatchEvent(new Event(LEGACY_SESSION_INVALIDATED));
      resolveUser({ data: { user: { id: "synthetic" } }, error: null });
      await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
      expect(mocks.navigate).not.toHaveBeenCalled();
    },
  );

  it.each(["login", "cadastro"] as const)(
    "não navega após invalidação global durante o envio de %s",
    async (page) => {
      let resolveUser!: (value: unknown) => void;
      const session = { access_token: "token-a", user: { id: "synthetic" } };
      mocks.signIn.mockResolvedValue({ data: { session }, error: null });
      mocks.signUp.mockResolvedValue({ data: { session }, error: null });
      mocks.getUser.mockReturnValueOnce(
        new Promise((resolve) => {
          resolveUser = resolve;
        }),
      );
      render(page === "login" ? <LoginPage /> : <RegisterPage />);
      await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
      if (page === "cadastro") {
        fillRegistration();
        fireEvent.click(screen.getByRole("button", { name: "Criar Minha Conta" }));
      } else {
        fireEvent.change(screen.getByLabelText("E-mail"), {
          target: { value: "teste@example.test" },
        });
        fireEvent.change(screen.getByLabelText("Senha"), {
          target: { value: "synthetic-password" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
      }
      await waitFor(() => expect(mocks.getUser).toHaveBeenCalled());
      window.dispatchEvent(new Event(LEGACY_SESSION_INVALIDATED));
      resolveUser({ data: { user: { id: "synthetic" } }, error: null });
      expect(
        await screen.findByText("Não foi possível validar sua sessão. Entre novamente."),
      ).toBeTruthy();
      expect(mocks.navigate).not.toHaveBeenCalled();
      expect(mocks.clear).not.toHaveBeenCalled();
    },
  );

  it("aguarda confirmação de e-mail quando não há sessão", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<RegisterPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    fillRegistration();
    fireEvent.click(screen.getByRole("button", { name: "Criar Minha Conta" }));
    expect(await screen.findByText("Confirme seu e-mail")).toBeTruthy();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("navega por SPA após validar a sessão", async () => {
    mocks.signUp.mockResolvedValue({
      data: { session: { access_token: "token-a", user: { id: "synthetic" } } },
      error: null,
    });
    render(<RegisterPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    fillRegistration();
    fireEvent.click(screen.getByRole("button", { name: "Criar Minha Conta" }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/dashboard" }));
    expect(mocks.getUser).toHaveBeenCalled();
  });

  it("explica convite indisponível sem enviar o token", async () => {
    mocks.search = { token: "synthetic-invite" };
    render(<RegisterPage />);
    expect(screen.getByText("Convite indisponível")).toBeTruthy();
    expect(screen.queryByText("synthetic-invite")).toBeNull();
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("foca a confirmação e limpa o erro ao editar a senha", async () => {
    render(<RegisterPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    fillRegistration();
    fireEvent.change(screen.getByLabelText("Confirmar Senha"), { target: { value: "different" } });
    fireEvent.click(screen.getByRole("button", { name: "Criar Minha Conta" }));
    const confirmation = screen.getByLabelText("Confirmar Senha");
    expect(document.activeElement).toBe(confirmation);
    expect(confirmation.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "different" } });
    expect(screen.queryByText("As senhas não coincidem.")).toBeNull();
  });

  it("preserva a sessão e não navega se a rede falhar no login", async () => {
    mocks.signIn.mockResolvedValue({
      data: { session: { access_token: "token-a", user: { id: "synthetic-user" } } },
      error: null,
    });
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: new Error("offline") });
    render(<LoginPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "teste@example.test" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "synthetic-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
    expect(
      await screen.findByText(
        "O serviço de autenticação está indisponível. Tente novamente em instantes.",
      ),
    ).toBeTruthy();
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("preserva a sessão em exceção de rede", async () => {
    mocks.getUser.mockRejectedValue(new Error("offline"));
    await expect(verifyLegacySession("synthetic-user", () => true, "token-a")).rejects.toThrow(
      "Não foi possível confirmar a sessão pela rede.",
    );
    expect(mocks.clear).not.toHaveBeenCalled();
  });
});

describe("W1 — desmontagem durante autenticação", () => {
  it.each(["login", "cadastro"] as const)("descarta resposta tardia de %s", async (page) => {
    let resolveUser!: (value: unknown) => void;
    const session = { access_token: "token-a", user: { id: "synthetic" } };
    mocks.signIn.mockResolvedValue({ data: { session }, error: null });
    mocks.signUp.mockResolvedValue({ data: { session }, error: null });
    mocks.getUser.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveUser = resolve;
      }),
    );
    const view = render(page === "login" ? <LoginPage /> : <RegisterPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    if (page === "cadastro") {
      fillRegistration();
      fireEvent.click(screen.getByRole("button", { name: "Criar Minha Conta" }));
    } else {
      fireEvent.change(screen.getByLabelText("E-mail"), {
        target: { value: "teste@example.test" },
      });
      fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "synthetic-password" } });
      fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
    }
    await waitFor(() => expect(mocks.getUser).toHaveBeenCalled());
    view.unmount();
    resolveUser({ data: { user: session.user }, error: null });
    await Promise.resolve();
    await Promise.resolve();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});

it.each(["login", "cadastro"] as const)(
  "preserva a sessão de %s quando a confirmação inicial falha pela rede",
  async (page) => {
    mocks.getSession.mockResolvedValue({
      data: { session: { user: { id: "synthetic" }, access_token: "token-a" } },
      error: null,
    });
    mocks.getUser.mockRejectedValue(new Error("offline"));
    render(page === "login" ? <LoginPage /> : <RegisterPage />);
    await waitFor(() => expect(mocks.getUser).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  },
);
