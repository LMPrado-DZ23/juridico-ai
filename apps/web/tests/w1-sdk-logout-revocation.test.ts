// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";

vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));

it("revoga no SDK real mesmo após retirar a sessão da aplicação", async () => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-key");
  const token = `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, sub: "user" }))}.signature`;
  const fetcher = vi.fn(async (input: RequestInfo | URL) => {
    if (String(input).includes("/token"))
      return new Response(
        JSON.stringify({
          access_token: token,
          refresh_token: "test-refresh",
          expires_in: 3600,
          token_type: "bearer",
          user: { id: "user" },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    return new Response(null, { status: 204 });
  });
  vi.stubGlobal("fetch", fetcher);
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { logoutLegacySession } = await import("@/services/auth/legacy-logout");
    const login = await supabase.auth.signInWithPassword({
      email: "test@example.com",
      password: "test",
    });
    expect(login.error).toBeNull();
    const logout = logoutLegacySession();
    expect(await logout).toBe(true);
    const call = fetcher.mock.calls.find(([url]) => String(url).includes("/logout"));
    expect(call).toBeDefined();
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});

it("reproduz a perda da revogação quando o storage é apagado antes da leitura assíncrona", async () => {
  const memory = new Map<string, string>();
  const fetcher = vi.fn(async () => new Response(null, { status: 204 }));
  const sdk = createClient("https://example.supabase.co", "test-key", {
    global: { fetch: fetcher },
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: true,
      storageKey: "test-session",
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
  await sdk.auth.getSession();
  const token = `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.signature`;
  memory.set(
    "test-session",
    JSON.stringify({
      access_token: token,
      refresh_token: "test",
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: "user" },
    }),
  );
  const pending = sdk.auth.signOut({ scope: "local" });
  memory.clear();
  await pending;
  expect(fetcher).not.toHaveBeenCalled();
});
