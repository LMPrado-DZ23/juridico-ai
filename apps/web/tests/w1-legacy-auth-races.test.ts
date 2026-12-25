// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => sdk);
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));

describe("proteção da sessão legada", () => {
  let addListener: ReturnType<typeof vi.spyOn>;
  afterEach(() => {
    for (const [type, listener] of addListener.mock.calls) {
      if (type === "storage") window.removeEventListener(type, listener as EventListener);
    }
    vi.restoreAllMocks();
  });
  beforeEach(() => {
    addListener = vi.spyOn(window, "addEventListener");
    vi.resetModules();
    sdk.createClient.mockReset();
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-key");
  });

  it("desativa refresh automático e detecção global de URL, e rejeita escrita tardia após limpeza", async () => {
    const signInWithPassword = vi.fn();
    sdk.createClient.mockReturnValue({ auth: { signInWithPassword } });
    const mod = await import("@/integrations/supabase/client");
    void mod.supabase.auth;
    const options = sdk.createClient.mock.calls[0]![2].auth;
    expect(options.autoRefreshToken).toBe(false);
    expect(options.detectSessionInUrl).toBe(false);
    options.storage.setItem("session", "old");
    mod.clearLegacyAuthMemory();
    options.storage.setItem("session", "late");
    expect(options.storage.getItem("session")).toBeNull();
    await mod.supabase.auth.signInWithPassword({ email: "test@example.com", password: "test" });
    const nextStorage = sdk.createClient.mock.calls[1]![2].auth.storage;
    options.storage.setItem("session", "late");
    nextStorage.setItem("session", "new");
    expect(options.storage.getItem("session")).toBeNull();
    expect(nextStorage.getItem("session")).toBe("new");
  });

  it("limpa a memória e notifica a página ao receber logout de outra aba", async () => {
    sdk.createClient.mockReturnValue({ auth: {} });
    const mod = await import("@/integrations/supabase/client");
    void mod.supabase.auth;
    const storage = sdk.createClient.mock.calls[0]![2].auth.storage;
    storage.setItem("session", "old");
    const listener = vi.fn();
    window.addEventListener("dz23:legacy-session-invalidated", listener);
    window.dispatchEvent(
      new StorageEvent("storage", { key: "dz23:legacy-logout-signal", newValue: "event" }),
    );
    expect(storage.getItem("session")).toBeNull();
    storage.setItem("session", "late");
    expect(storage.getItem("session")).toBeNull();
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener("dz23:legacy-session-invalidated", listener);
  });
});
