// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  signUp: vi.fn(),
  factor: vi.fn(),
  offer: vi.fn(),
  verify: vi.fn(),
  navigate: vi.fn(),
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.session, signUp: mocks.signUp } },
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useSearch: () => ({}),
  Link: () => null,
}));
vi.mock("@/services/auth/passkeys", () => ({ requiredTotpFactor: mocks.factor }));
vi.mock("@/services/auth/passkey-onboarding", () => ({
  shouldOfferPasskeyOnboarding: mocks.offer,
}));
vi.mock("@/services/auth/legacy-session", () => ({
  LEGACY_SESSION_INVALIDATED: "invalidated",
  verifyLegacySession: mocks.verify,
}));
vi.mock("@/components/auth/PasskeyOnboarding", () => ({
  PasskeyOnboarding: () => <p>Cadastro de passkey</p>,
}));
import { RegisterPage } from "@/pages/auth/RegisterPage";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ data: { session: null }, error: null });
  mocks.verify.mockResolvedValue(true);
  mocks.factor.mockResolvedValue(null);
  mocks.offer.mockResolvedValue(true);
});
afterEach(cleanup);
async function submit() {
  render(<RegisterPage />);
  const button = await screen.findByRole("button", { name: "Criar Minha Conta" });
  await vi.waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
  fireEvent.change(screen.getByLabelText("Nome completo"), {
    target: { value: "Pessoa de teste" },
  });
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "teste@example.invalid" } });
  fireEvent.change(screen.getByLabelText("Senha", { exact: true }), {
    target: { value: "senha-de-teste" },
  });
  fireEvent.change(screen.getByLabelText("Confirmar Senha"), {
    target: { value: "senha-de-teste" },
  });
  fireEvent.click(button);
}
it("oferece onboarding quando o cadastro retorna sessão confirmada", async () => {
  mocks.signUp.mockResolvedValue({
    data: {
      session: { user: { id: "usuario", email_confirmed_at: "2026-01-01" }, access_token: "teste" },
    },
    error: null,
  });
  await submit();
  expect(await screen.findByText("Cadastro de passkey")).toBeTruthy();
});
it("aguarda confirmação quando o cadastro não retorna sessão", async () => {
  mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
  await submit();
  expect(await screen.findByText("Confirme seu e-mail")).toBeTruthy();
  expect(mocks.offer).not.toHaveBeenCalled();
});
it("encaminha para MFA antes de oferecer onboarding", async () => {
  mocks.signUp.mockResolvedValue({
    data: { session: { user: { id: "usuario" }, access_token: "teste" } },
    error: null,
  });
  mocks.factor.mockResolvedValue("fator");
  await submit();
  await vi.waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/auth/login" }));
  expect(mocks.offer).not.toHaveBeenCalled();
});
