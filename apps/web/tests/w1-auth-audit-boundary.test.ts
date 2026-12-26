import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
// A primeira importação pode exigir mais tempo em worktrees com dependências junctionadas.
vi.setConfig({ testTimeout: 30000 });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("sessão legada", () => {
  it("mantém tokens apenas em memória e remove a cópia antiga", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic-key");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    localStorage.setItem("sb-synthetic-auth-token", "synthetic-old");
    mocks.createClient.mockReturnValue({ auth: {} });
    const client = await import("@/integrations/supabase/client");
    void client.supabase.auth;
    const call = mocks.createClient.mock.calls[0];
    expect(call).toBeDefined();
    if (!call) throw new Error("Cliente não foi criado");
    const options = call[2];
    const storage = options.auth.storage;
    storage.setItem("session", "synthetic-token");
    expect(storage.getItem("session")).toBe("synthetic-token");
    expect(localStorage.getItem("session")).toBeNull();
    expect(localStorage.getItem("sb-synthetic-auth-token")).toBeNull();
    expect(window).not.toHaveProperty("__supabase");
    client.clearLegacyAuthMemory();
    expect(storage.getItem("session")).toBeNull();
  });

  it("não cria cliente sem configuração", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    const client = await import("@/integrations/supabase/client");
    expect(() => client.supabase.auth).toThrow("Autenticação indisponível");
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("encerra memória mesmo se a revogação falhar", async () => {
    const clear = vi.fn();
    vi.doMock("@/integrations/supabase/client", () => ({
      clearLegacyAuthMemory: clear,
      broadcastLegacyLogout: vi.fn(),
      supabase: { auth: { signOut: mocks.signOut } },
    }));
    mocks.signOut.mockRejectedValue(new Error("offline"));
    const { logoutLegacySession } = await import("@/services/auth/legacy-logout");
    expect(await logoutLegacySession()).toBe(false);
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(clear).toHaveBeenCalledOnce();
    vi.doUnmock("@/integrations/supabase/client");
  });
});

it("diagnóstico do navegador não grava auditoria", async () => {
  const { logger } = await import("@/services/production-logger");
  expect(() => logger.info("evento sintético", { company_id: "synthetic" })).not.toThrow();
  expect(mocks.createClient).not.toHaveBeenCalled();
});
