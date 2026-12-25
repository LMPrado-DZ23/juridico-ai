// @vitest-environment jsdom
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => sdk);
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("corridas de logout legado W1-R02/R03/R04", () => {
  const instances: Array<{
    storage: {
      getItem: (key: string) => string | null;
      setItem: (key: string, value: string) => void;
      removeItem: (key: string) => void;
    };
    finishLogin: ReturnType<typeof deferred<void>>;
    finishLogout: ReturnType<typeof deferred<void>>;
    emit: (event: string) => void;
  }> = [];
  let addListener: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.resetModules();
    instances.length = 0;
    addListener = vi.spyOn(window, "addEventListener");
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-key");
    sdk.createClient.mockReset().mockImplementation((_url, _key, options) => {
      const storage = options.auth.storage;
      const finishLogin = deferred<void>();
      const finishLogout = deferred<void>();
      const callbacks = new Set<(event: string, session: null) => void>();
      instances.push({
        storage,
        finishLogin,
        finishLogout,
        emit: (event) => callbacks.forEach((cb) => cb(event, null)),
      });
      return {
        auth: {
          onAuthStateChange: (cb: (event: string, session: null) => void) => {
            callbacks.add(cb);
            return { data: { subscription: { unsubscribe: () => callbacks.delete(cb) } } };
          },
          signInWithPassword: async () => {
            await finishLogin.promise;
            storage.setItem("session", "login");
            callbacks.forEach((cb) => cb("SIGNED_IN", null));
            return { error: null };
          },
          signOut: async () => {
            await finishLogout.promise;
            storage.removeItem("session");
            callbacks.forEach((cb) => cb("SIGNED_OUT", null));
            return { error: null };
          },
        },
      };
    });
  });

  afterEach(() => {
    for (const [type, listener] of addListener.mock.calls) {
      if (type === "storage") window.removeEventListener(type, listener as EventListener);
    }
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("invalida antes da resposta do SDK e impede escrita e remoção antigas após novo login", async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { logoutLegacySession } = await import("@/services/auth/legacy-logout");
    const events = vi.fn();
    const subscription = supabase.auth.onAuthStateChange(events).data.subscription;
    const oldLogin = supabase.auth.signInWithPassword({ email: "a", password: "a" });
    const old = instances[0]!;
    old.storage.setItem("session", "old");
    const logout = logoutLegacySession();
    // O SDK antigo ainda pode precisar ler a sessão para revogar o token.
    expect(old.storage.getItem("session")).toBe("old");
    const newLogin = supabase.auth.signInWithPassword({ email: "b", password: "b" });
    const fresh = instances[1]!;
    fresh.finishLogin.resolve();
    await newLogin;
    old.finishLogin.resolve();
    old.finishLogout.resolve();
    await oldLogin;
    expect(await logout).toBe(true);
    expect(old.storage.getItem("session")).toBeNull();
    expect(fresh.storage.getItem("session")).toBe("login");
    expect(events.mock.calls.map(([event]) => event)).toEqual(["SIGNED_OUT", "SIGNED_IN"]);
    subscription.unsubscribe();
    fresh.emit("SIGNED_IN");
    expect(events).toHaveBeenCalledTimes(2);
  });

  it("sinaliza entre abas sem randomUUID e bloqueia operações pendentes", async () => {
    const { supabase, broadcastLegacyLogout } = await import("@/integrations/supabase/client");
    const uuid = vi.spyOn(crypto, "randomUUID").mockImplementation(() => {
      throw new Error("indisponível");
    });
    const pending = supabase.auth.signInWithPassword({ email: "a", password: "a" });
    const old = instances[0]!;
    const invalidated = vi.fn();
    window.addEventListener("dz23:legacy-session-invalidated", invalidated);
    broadcastLegacyLogout();
    const first = localStorage.getItem("dz23:legacy-logout-signal");
    broadcastLegacyLogout();
    expect(first).toBeTruthy();
    expect(localStorage.getItem("dz23:legacy-logout-signal")).not.toBe(first);
    expect(uuid).not.toHaveBeenCalled();
    window.dispatchEvent(
      new StorageEvent("storage", { key: "dz23:legacy-logout-signal", newValue: first }),
    );
    expect(invalidated).not.toHaveBeenCalled();
    localStorage.setItem("dz23:legacy-logout-signal", "logout-outra-aba-atual");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "dz23:legacy-logout-signal",
        newValue: "logout-outra-aba-atual",
      }),
    );
    old.finishLogin.resolve();
    await pending;
    expect(old.storage.getItem("session")).toBeNull();
    expect(invalidated).toHaveBeenCalledOnce();
    window.removeEventListener("dz23:legacy-session-invalidated", invalidated);
  });

  it("invalida a sessão antes da próxima requisição mesmo antes do evento storage", async () => {
    const { supabase, legacySessionSignal } = await import("@/integrations/supabase/client");
    const pending = supabase.auth.signInWithPassword({ email: "a", password: "a" });
    const old = instances[0]!;
    const signal = legacySessionSignal();
    localStorage.setItem("dz23:legacy-logout-signal", "logout-outra-aba");
    expect(legacySessionSignal()).not.toBe(signal);
    expect(signal.aborted).toBe(true);
    old.finishLogin.resolve();
    await pending;
    expect(old.storage.getItem("session")).toBeNull();
    localStorage.removeItem("dz23:legacy-logout-signal");
  });

  it("aceita logout pelo canal quando a escrita no armazenamento falha", async () => {
    localStorage.setItem("dz23:legacy-logout-signal", "anterior");
    const channel = {
      onmessage: null as ((event: { data: unknown }) => void) | null,
      postMessage: vi.fn(),
    };
    vi.stubGlobal(
      "BroadcastChannel",
      class {
        constructor() {
          return channel;
        }
      },
    );
    const { supabase, legacySessionSignal } = await import("@/integrations/supabase/client");
    const pending = supabase.auth.signInWithPassword({ email: "a", password: "a" });
    const old = instances[0]!;
    const signal = legacySessionSignal();
    channel.onmessage?.({ data: { id: "outra-aba", persisted: false } });
    expect(signal.aborted).toBe(true);
    const freshSignal = legacySessionSignal();
    expect(freshSignal.aborted).toBe(false);
    old.finishLogin.resolve();
    old.finishLogout.resolve();
    await pending;
    expect(old.storage.getItem("session")).toBeNull();
    localStorage.removeItem("dz23:legacy-logout-signal");
  });
});
