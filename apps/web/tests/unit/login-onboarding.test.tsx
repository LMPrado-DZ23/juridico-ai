// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  factor: vi.fn(),
  offer: vi.fn(),
  verify: vi.fn(),
  navigate: vi.fn(),
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.session } },
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useSearch: () => ({}),
  Link: () => null,
}));
vi.mock("@/services/auth/passkeys", () => ({
  passkeysEnabled: true,
  supportsPasskeys: () => true,
  requiredTotpFactor: mocks.factor,
  signInWithPasskey: vi.fn(),
}));
vi.mock("@/services/auth/passkey-onboarding", () => ({
  shouldOfferPasskeyOnboarding: mocks.offer,
}));
vi.mock("@/services/auth/legacy-session", () => ({
  LEGACY_SESSION_INVALIDATED: "invalidated",
  verifyLegacySession: mocks.verify,
}));
vi.mock("@/components/auth/TotpChallenge", () => ({
  TotpChallenge: ({ onVerified }: { onVerified: () => void }) => (
    <button onClick={onVerified}>Verificar TOTP</button>
  ),
}));
vi.mock("@/components/auth/RecoverySupportRequest", () => ({
  RecoverySupportRequest: () => null,
}));
vi.mock("@/components/auth/PasskeyOnboarding", () => ({
  PasskeyOnboarding: () => <p>Cadastro de passkey</p>,
}));
import { LoginPage } from "@/pages/auth/LoginPage";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({
    data: {
      session: {
        user: { id: "usuario", email_confirmed_at: "2026-01-01" },
        access_token: "token-de-teste",
      },
    },
    error: null,
  });
  mocks.verify.mockResolvedValue(true);
  mocks.offer.mockResolvedValue(true);
});
afterEach(cleanup);
it("oferece onboarding ao retornar da confirmação com sessão válida", async () => {
  mocks.factor.mockResolvedValue(null);
  render(<LoginPage />);
  expect(await screen.findByText("Cadastro de passkey")).toBeTruthy();
  expect(mocks.navigate).not.toHaveBeenCalled();
});
it("só oferece onboarding após concluir MFA e validar a sessão", async () => {
  mocks.factor.mockResolvedValueOnce("fator").mockResolvedValue(null);
  render(<LoginPage />);
  const verify = await screen.findByRole("button", { name: "Verificar TOTP" });
  expect(mocks.offer).not.toHaveBeenCalled();
  fireEvent.click(verify);
  expect(await screen.findByText("Cadastro de passkey")).toBeTruthy();
  expect(mocks.verify).toHaveBeenCalled();
});
it("permite repetir a conclusão após falha transitória de sessão pós-MFA", async () => {
  mocks.factor.mockResolvedValueOnce("fator").mockResolvedValue(null);
  mocks.session
    .mockResolvedValueOnce({ data: { session: { user: { id: "usuario" } } }, error: null })
    .mockRejectedValueOnce(new Error("falha temporária"));
  render(<LoginPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Verificar TOTP" }));
  const retry = await screen.findByRole("button", { name: "Tentar concluir acesso novamente" });
  fireEvent.click(retry);
  expect(await screen.findByText("Cadastro de passkey")).toBeTruthy();
});
