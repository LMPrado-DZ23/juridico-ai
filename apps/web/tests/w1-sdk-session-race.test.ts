import { createClient } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  clear: vi.fn(),
  signal: new AbortController().signal,
  principal: undefined as unknown,
}));
vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return state.principal;
  },
  clearLegacyAuthMemory: state.clear,
  legacySessionSignal: () => state.signal,
}));

import { verifyLegacySession } from "@/services/auth/legacy-session";

const encode = (value: unknown) =>
  btoa(JSON.stringify(value)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const expiry = Math.floor(Date.now() / 1000) + 3600;
const token = (id: string) =>
  `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: id, exp: expiry })}.c2ln`;
const user = { id: "new", aud: "authenticated", role: "authenticated" };

afterEach(() => {
  state.principal = undefined;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it.each([true, false])(
  "preserva a sessão principal após session_not_found (geração atual %s)",
  async (isCurrent) => {
    let started!: () => void;
    let release!: () => void;
    const requestStarted = new Promise<void>((resolve) => {
      started = resolve;
    });
    const responseReleased = new Promise<void>((resolve) => {
      release = resolve;
    });
    const fetchMock = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      const authorization = new Headers(init?.headers).get("authorization");
      if (authorization === `Bearer ${token("old")}`) {
        started();
        await responseReleased;
        return Response.json(
          { code: "session_not_found", message: "synthetic" },
          { status: 403, headers: { "x-supabase-api-version": "2024-01-01" } },
        );
      }
      return Response.json(user);
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "synthetic-key");
    const memory = new Map<string, string>();
    const principal = createClient("https://example.invalid", "synthetic-key", {
      auth: {
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storage: {
          getItem: (key) => memory.get(key) ?? null,
          setItem: (key, value) => {
            memory.set(key, value);
          },
          removeItem: (key) => {
            memory.delete(key);
          },
        },
      },
    });
    state.principal = principal;
    const events: string[] = [];
    const subscription = principal.auth.onAuthStateChange((event) => {
      events.push(event);
    }).data.subscription;
    let current = true;
    const pending = verifyLegacySession("old", () => current, token("old"));
    await requestStarted;
    const signedIn = await principal.auth.setSession({
      access_token: token("new"),
      refresh_token: "synthetic-refresh",
    });
    expect(signedIn.error).toBeNull();
    expect(signedIn.data.session?.user.id).toBe("new");
    expect((await principal.auth.getSession()).data.session?.user.id).toBe("new");
    // A troca de sessão pode ocorrer antes de o consumidor perceber a nova geração.
    current = isCurrent;
    release();
    expect(await pending).toBe(false);
    expect((await principal.auth.getSession()).data.session?.user.id).toBe("new");
    expect(events).not.toContain("SIGNED_OUT");
    expect(state.clear).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    subscription.unsubscribe();
  },
);
