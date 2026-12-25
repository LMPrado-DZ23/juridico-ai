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
});
