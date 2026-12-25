import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  verifyOtp: vi.fn(),
  setSession: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.create }));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
import {
  beginPasswordRecovery,
  discardPasswordRecovery,
  updateRecoveredPassword,
  PASSWORD_RECOVERY_TTL_MS,
} from "@/services/auth/password-recovery";
const session = { access_token: "synthetic-access", refresh_token: "synthetic-refresh" };
const user = { id: "synthetic-user" };
beforeEach(() => {
  discardPasswordRecovery();
  vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
  mocks.create.mockReturnValue({ auth: mocks });
  mocks.verifyOtp.mockResolvedValue({ data: { session, user }, error: null });
  mocks.setSession.mockResolvedValue({ data: { session, user }, error: null });
  mocks.getUser.mockResolvedValue({ data: { user }, error: null });
  mocks.updateUser.mockResolvedValue({ error: null });
  mocks.signOut.mockResolvedValue({ error: null });
});
afterEach(() => {
  discardPasswordRecovery();
  vi.useRealTimers();
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  window.history.replaceState({}, "", "/");
});
describe("recuperação isolada", () => {
  it("valida token hash no provedor sem persistência", async () => {
    window.history.replaceState({}, "", "/auth/reset-password?type=recovery&token_hash=synthetic");
    const first = beginPasswordRecovery();
    expect(window.location.search).toBe("");
    await expect(first).resolves.toBe(true);
    await expect(beginPasswordRecovery()).resolves.toBe(true);
    expect(mocks.create).toHaveBeenCalledWith(expect.any(String), expect.any(String), {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    expect(mocks.verifyOtp).toHaveBeenCalledWith({ token_hash: "synthetic", type: "recovery" });
    await expect(updateRecoveredPassword("synthetic-password")).resolves.toBe(true);
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: "synthetic-password" });
    await expect(updateRecoveredPassword("other")).resolves.toBe(false);
  });
  it("valida retorno implícito e identidade", async () => {
    window.history.replaceState(
      {},
      "",
      "/auth/reset-password#type=recovery&access_token=a&refresh_token=b",
    );
    mocks.getUser.mockResolvedValue({ data: { user: { id: "other" } }, error: null });
    await expect(beginPasswordRecovery()).resolves.toBe(false);
    expect(window.location.hash).toBe("");
    await expect(updateRecoveredPassword("synthetic-password")).resolves.toBe(false);
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it("recusa retorno ausente, inválido ou de outro tipo", async () => {
    window.history.replaceState({}, "", "/auth/reset-password?type=signup&token_hash=synthetic");
    await expect(beginPasswordRecovery()).resolves.toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(window.location.search).toBe("");
  });

  it("expira a recuperação local mesmo se o temporizador estiver atrasado", async () => {
    vi.useFakeTimers();
    window.history.replaceState({}, "", "/auth/reset-password?type=recovery&token_hash=synthetic");
    await expect(beginPasswordRecovery()).resolves.toBe(true);
    vi.setSystemTime(Date.now() + PASSWORD_RECOVERY_TTL_MS);
    await expect(updateRecoveredPassword("synthetic-password")).resolves.toBe(false);
    await expect(beginPasswordRecovery()).resolves.toBe(false);
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("descarta validação pendente ao expirar ou receber logout", async () => {
    vi.useFakeTimers();
    let finish!: (value: unknown) => void;
    mocks.verifyOtp.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    window.history.replaceState({}, "", "/auth/reset-password?type=recovery&token_hash=synthetic");
    const pending = beginPasswordRecovery();
    window.dispatchEvent(new Event("dz23:legacy-session-invalidated"));
    vi.advanceTimersByTime(PASSWORD_RECOVERY_TTL_MS);
    finish({ data: { session, user }, error: null });
    await expect(pending).resolves.toBe(false);
    await expect(updateRecoveredPassword("synthetic-password")).resolves.toBe(false);
  });

  it("concluir uma atualização antiga preserva o cliente da nova geração", async () => {
    let finish!: (value: unknown) => void;
    const oldAuth = {
      verifyOtp: vi.fn().mockResolvedValue({ data: { session, user }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }),
      updateUser: vi.fn().mockReturnValue(
        new Promise((resolve) => {
          finish = resolve;
        }),
      ),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    };
    const newAuth = {
      verifyOtp: vi.fn().mockResolvedValue({ data: { session, user }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }),
      updateUser: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    };
    mocks.create.mockReturnValueOnce({ auth: oldAuth }).mockReturnValueOnce({ auth: newAuth });
    window.history.replaceState({}, "", "/auth/reset-password?type=recovery&token_hash=old");
    await expect(beginPasswordRecovery()).resolves.toBe(true);
    const updating = updateRecoveredPassword("old-password");
    await expect(updateRecoveredPassword("duplicate")).resolves.toBe(false);
    window.history.replaceState({}, "", "/auth/reset-password?type=recovery&token_hash=new");
    await expect(beginPasswordRecovery()).resolves.toBe(true);
    finish({ error: null });
    await expect(updating).resolves.toBe(false);
    expect(oldAuth.signOut).toHaveBeenCalledOnce();
    expect(newAuth.signOut).not.toHaveBeenCalled();
    await expect(updateRecoveredPassword("new-password")).resolves.toBe(true);
    expect(newAuth.updateUser).toHaveBeenCalledWith({ password: "new-password" });
  });
});
