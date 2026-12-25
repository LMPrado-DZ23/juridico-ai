// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  create: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.create }));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import {
  beginPasswordRecovery,
  discardPasswordRecovery,
  PASSWORD_RECOVERY_TTL_MS,
  updateRecoveredPassword,
} from "@/services/auth/password-recovery";

const session = { access_token: "synthetic-access", refresh_token: "synthetic-refresh" };
const user = { id: "synthetic-user" };
function client() {
  return {
    auth: {
      verifyOtp: vi.fn().mockResolvedValue({ data: { session, user }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }),
      updateUser: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
  };
}
function link(token: string) {
  window.history.replaceState({}, "", `/auth/reset-password?type=recovery&token_hash=${token}`);
}
beforeEach(() => {
  discardPasswordRecovery();
  vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
});
afterEach(() => {
  cleanup();
  discardPasswordRecovery();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
  window.history.replaceState({}, "", "/");
});

it("foca a confirmação e anuncia a divergência", async () => {
  mocks.create.mockReturnValue(client());
  link("a");
  render(<ResetPasswordPage />);
  const password = await screen.findByLabelText("Nova senha");
  const confirmation = screen.getByLabelText("Confirmar nova senha");
  fireEvent.change(password, { target: { value: "synthetic-one" } });
  fireEvent.change(confirmation, { target: { value: "synthetic-two" } });
  fireEvent.click(screen.getByRole("button", { name: "Atualizar senha" }));
  expect(document.activeElement).toBe(confirmation);
  expect(screen.getByRole("alert").textContent).toContain("As senhas não coincidem");
  expect(confirmation.getAttribute("aria-invalid")).toBe("true");
  fireEvent.change(confirmation, { target: { value: "synthetic-one" } });
  expect(screen.queryByRole("alert")).toBeNull();
});

it("não navega nem descarta B quando a atualização de A termina", async () => {
  const a = client();
  const b = client();
  let finish!: (value: { error: null }) => void;
  a.auth.updateUser.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  mocks.create.mockReturnValueOnce(a).mockReturnValueOnce(b);
  link("a");
  render(<ResetPasswordPage />);
  fireEvent.change(await screen.findByLabelText("Nova senha"), {
    target: { value: "synthetic-a" },
  });
  fireEvent.change(screen.getByLabelText("Confirmar nova senha"), {
    target: { value: "synthetic-a" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Atualizar senha" }));
  await act(async () => {
    link("b");
    expect(await beginPasswordRecovery()).toBe(true);
  });
  await act(async () => {
    finish({ error: null });
  });
  expect(mocks.navigate).not.toHaveBeenCalled();
  expect(mocks.success).not.toHaveBeenCalled();
  expect(b.auth.signOut).not.toHaveBeenCalled();
  await expect(updateRecoveredPassword("synthetic-b")).resolves.toBe(true);
  expect(b.auth.updateUser).toHaveBeenCalledWith({ password: "synthetic-b" });
});

it.each(["expiração", "logout"])("mostra ação acessível após %s", async (reason) => {
  vi.useFakeTimers();
  mocks.create.mockReturnValue(client());
  link("a");
  render(<ResetPasswordPage />);
  await act(async () => {});
  expect(screen.getByLabelText("Nova senha")).toBeTruthy();
  act(() => {
    if (reason === "expiração") vi.advanceTimersByTime(PASSWORD_RECOVERY_TTL_MS);
    else window.dispatchEvent(new Event("dz23:legacy-session-invalidated"));
  });
  expect(screen.getByRole("alert").textContent).toContain("Link inválido");
  expect(screen.queryByLabelText("Nova senha")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Solicitar novo link" }));
  expect(mocks.navigate).toHaveBeenCalledWith({ to: "/auth/forgot-password" });
});
