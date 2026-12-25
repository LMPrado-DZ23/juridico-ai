// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
  return {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    verify: vi.fn(),
  };
});
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: mocks },
}));
vi.mock("@/services/auth/legacy-session", () => ({
  LEGACY_SESSION_INVALIDATED: "dz23:legacy-session-invalidated",
  verifyLegacySession: mocks.verify,
  invalidateLegacySession: vi.fn(),
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
import { useAuth } from "@/hooks/use-auth";

it("termina o carregamento quando a verificação atual recusa a sessão", async () => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
  mocks.getSession.mockResolvedValue({
    data: { session: { user: { id: "u" }, access_token: "synthetic" } },
    error: null,
  });
  mocks.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  mocks.verify.mockResolvedValue(false);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(mocks.verify).toHaveBeenCalled();
  expect(result.current.isAuthenticated).toBe(false);
  expect(client.getQueryData(["session"])).toBeNull();
  unmount();
  client.clear();
  vi.unstubAllEnvs();
});

it("não libera sessão sem confirmação na rede e aceita nova confirmação", async () => {
  const candidate = { user: { id: "u" }, access_token: "synthetic" };
  let onChange!: (event: string, session: typeof candidate) => void;
  mocks.getSession.mockResolvedValue({ data: { session: candidate }, error: null });
  mocks.onAuthStateChange.mockImplementation((callback) => {
    onChange = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  mocks.verify.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(true);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.isAuthenticated).toBe(false);
  expect(client.getQueryData(["session"])).toBeNull();
  await act(async () => { onChange("SIGNED_IN", candidate); });
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  unmount();
  client.clear();
});
