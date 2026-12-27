import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isSafeLoginDestination,
  rememberLoginDestination,
  takeLoginDestination,
} from "../src/services/auth/login-destination";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  getSession: vi.fn(),
  signIn: vi.fn(),
  passkey: vi.fn(),
  factor: vi.fn(),
  offer: vi.fn(),
  verify: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useSearch: () => ({}),
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.getSession, signInWithPassword: mocks.signIn } },
}));
vi.mock("@/services/auth/legacy-session", () => ({
  LEGACY_SESSION_INVALIDATED: "session-invalidated",
  verifyLegacySession: mocks.verify,
}));
vi.mock("@/services/auth/session-timeout", () => ({ withSessionTimeout: (p: unknown) => p }));
vi.mock("@/services/auth/passkeys", () => ({
  passkeysEnabled: true,
  supportsPasskeys: () => true,
  requiredTotpFactor: mocks.factor,
  signInWithPasskey: mocks.passkey,
}));
vi.mock("@/services/auth/passkey-onboarding", () => ({
  shouldOfferPasskeyOnboarding: mocks.offer,
}));
vi.mock("@/components/auth/TotpChallenge", () => ({
  TotpChallenge: ({ onVerified }: { onVerified: () => void }) => (
    <button onClick={onVerified}>Confirmar MFA</button>
  ),
}));
vi.mock("@/components/auth/PasskeyOnboarding", () => ({
  PasskeyOnboarding: ({ onComplete }: { onComplete: () => void }) => (
    <button onClick={onComplete}>Concluir cadastro de passkey</button>
  ),
}));
import { LoginPage } from "../src/pages/auth/LoginPage";

const session = { access_token: "sintetico", user: { id: "teste" } };
beforeEach(() => {
  vi.clearAllMocks();
  rememberLoginDestination(undefined);
  mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
  mocks.signIn.mockResolvedValue({ data: { session }, error: null });
  mocks.passkey.mockResolvedValue(session);
  mocks.factor.mockResolvedValue(null);
  mocks.offer.mockResolvedValue(false);
  mocks.verify.mockResolvedValue(true);
});
afterEach(() => {
  cleanup();
  rememberLoginDestination(undefined);
});

describe("destino seguro do login", () => {
  it.each(["erro", "sem sessão", "verificação recusada"] as const)(
    "ignora resposta tardia após invalidação — %s",
    async (result) => {
      let resolve!: (value: unknown) => void;
      const pending = new Promise((done) => {
        resolve = done;
      });
      if (result === "verificação recusada") mocks.verify.mockReturnValueOnce(pending);
      else mocks.signIn.mockReturnValueOnce(pending);
      render(<LoginPage />);
      await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
      fireEvent.change(screen.getByLabelText("E-mail"), {
        target: { value: "teste@example.test" },
      });
      fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "senha-sintetica" } });
      fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
      if (result === "verificação recusada")
        await waitFor(() => expect(mocks.verify).toHaveBeenCalled());
      act(() => window.dispatchEvent(new Event("session-invalidated")));
      await act(async () => {
        resolve(
          result === "erro"
            ? { error: new Error("falha") }
            : result === "sem sessão"
              ? { data: { session: null }, error: null }
              : false,
        );
        await pending;
      });
      expect(screen.getByRole("alert").textContent).toBe(
        "Não foi possível validar sua sessão. Entre novamente.",
      );
      expect(mocks.navigate).not.toHaveBeenCalled();
    },
  );

  it("permite repetir navegação rejeitada com o destino original", async () => {
    rememberLoginDestination("/portal-cliente/processos");
    mocks.offer.mockResolvedValueOnce(true);
    mocks.navigate
      .mockRejectedValueOnce(new Error("falha temporária"))
      .mockResolvedValueOnce(undefined);
    render(<LoginPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "teste@example.test" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "senha-sintetica" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
    const complete = await screen.findByRole("button", { name: "Concluir cadastro de passkey" });
    fireEvent.click(complete);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível abrir o destino");
    fireEvent.click(complete);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledTimes(2));
    expect(mocks.navigate.mock.calls).toEqual([
      [{ to: "/portal-cliente/processos", replace: true }],
      [{ to: "/portal-cliente/processos", replace: true }],
    ]);
  });

  it("não consome o destino novamente enquanto a navegação aguarda validação", async () => {
    rememberLoginDestination("/portal-cliente/processos");
    mocks.offer.mockResolvedValueOnce(true);
    mocks.navigate.mockReturnValueOnce(new Promise(() => {}));
    render(<LoginPage />);
    await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "teste@example.test" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "senha-sintetica" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
    const complete = await screen.findByRole("button", { name: "Concluir cadastro de passkey" });
    fireEvent.click(complete);
    fireEvent.click(complete);
    expect(mocks.navigate).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/portal-cliente/processos", replace: true });
    expect(takeLoginDestination()).toBe("/dashboard");
  });

  it.each([
    "https://externo.test",
    "//externo.test",
    "/\\externo.test",
    "/processos/%2fexterno",
    "/processos/../perfil",
    "/processos?id=segredo",
    "/perfil#segredo",
    "/auth/login",
    "/processos/abc/extra",
    "/perfil\n",
  ])("rejeita %s", (path) => {
    expect(isSafeLoginDestination(path)).toBe(false);
    rememberLoginDestination(path);
    expect(takeLoginDestination()).toBe("/dashboard");
  });

  it("consome um caminho interno uma única vez", () => {
    rememberLoginDestination("/processos/caso-teste");
    expect(takeLoginDestination()).toBe("/processos/caso-teste");
    expect(takeLoginDestination()).toBe("/dashboard");
  });

  it("descarta o destino quando o prazo de dez minutos expira", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000);
    try {
      rememberLoginDestination("/processos/caso-teste");
      now.mockReturnValue(1_000 + 10 * 60_000);
      expect(takeLoginDestination()).toBe("/dashboard");
      expect(takeLoginDestination()).toBe("/dashboard");
    } finally {
      now.mockRestore();
    }
  });

  it("usa o dashboard sem destino em memória após recarregar", async () => {
    rememberLoginDestination("/processos/caso-teste");
    vi.resetModules();
    const reloaded = await import("../src/services/auth/login-destination");
    expect(reloaded.takeLoginDestination()).toBe("/dashboard");
  });

  it.each(["senha", "MFA", "passkey", "cadastro de passkey"] as const)(
    "retorna ao destino após %s",
    async (method) => {
      rememberLoginDestination("/processos/caso-teste");
      if (method === "MFA") mocks.factor.mockResolvedValueOnce("fator");
      if (method === "cadastro de passkey") mocks.offer.mockResolvedValueOnce(true);
      if (method === "MFA") {
        mocks.getSession
          .mockResolvedValueOnce({ data: { session: null }, error: null })
          .mockResolvedValueOnce({ data: { session }, error: null });
      }
      render(<LoginPage />);
      await waitFor(() => expect(screen.queryByText("Verificando sua sessão…")).toBeNull());
      if (method === "passkey") {
        fireEvent.click(screen.getByRole("button", { name: "Entrar com passkey" }));
      } else {
        fireEvent.change(screen.getByLabelText("E-mail"), {
          target: { value: "teste@example.test" },
        });
        fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "senha-sintetica" } });
        fireEvent.click(screen.getByRole("button", { name: "Entrar com senha e 2FA" }));
      }
      if (method === "MFA")
        fireEvent.click(await screen.findByRole("button", { name: "Confirmar MFA" }));
      if (method === "cadastro de passkey") {
        fireEvent.click(
          await screen.findByRole("button", { name: "Concluir cadastro de passkey" }),
        );
      }
      await waitFor(() =>
        expect(mocks.navigate).toHaveBeenCalledWith({
          to: "/processos/caso-teste",
          replace: true,
        }),
      );
    },
  );
});
