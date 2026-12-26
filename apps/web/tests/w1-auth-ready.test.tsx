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
    mfa: {
      getAuthenticatorAssuranceLevel: async () => ({
        data: { currentLevel: "aal1", nextLevel: "aal1" },
        error: null,
      }),
    },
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
  mocks.getSession.mockResolvedValue({ data: { session: candidate }, error: null });
  mocks.onAuthStateChange.mockImplementation(() => {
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
  await act(async () => {
    window.dispatchEvent(new Event("online"));
  });
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  unmount();
  client.clear();
});

it("preserva formulário no refresh e bloqueia troca de identidade até confirmar", async () => {
  const a = { user: { id: "a" }, access_token: "a" };
  let change!: (event: string, session: typeof a) => void;
  mocks.getSession.mockResolvedValue({ data: { session: a }, error: null });
  mocks.onAuthStateChange.mockImplementation((callback) => {
    change = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  let finish!: (value: boolean) => void;
  mocks.verify
    .mockResolvedValueOnce(true)
    .mockReturnValueOnce(
      new Promise((r) => {
        finish = r;
      }),
    )
    .mockResolvedValueOnce(false);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  act(() => change("TOKEN_REFRESHED", { ...a, access_token: "new" }));
  expect(result.current.user?.id).toBe("a");
  expect(client.getQueryData<typeof a>(["session"])?.access_token).toBe("a");
  await waitFor(() => expect(finish).toBeDefined());
  act(() => change("TOKEN_REFRESHED", { user: { id: "b" }, access_token: "b" }));
  expect(result.current.isAuthenticated).toBe(false);
  await act(async () => finish(true));
  await waitFor(() => expect(mocks.verify).toHaveBeenCalledTimes(3));
  expect(result.current.isAuthenticated).toBe(false);
  unmount();
  client.clear();
});

it("remove inventário em voo no logout antes de entrar novamente com a mesma identidade", async () => {
  const candidate = { user: { id: "u" }, access_token: "synthetic" };
  let change!: (event: string, session: typeof candidate | null) => void;
  mocks.getSession.mockResolvedValue({ data: { session: candidate }, error: null });
  mocks.verify.mockReset().mockResolvedValue(true);
  mocks.onAuthStateChange.mockImplementation((callback) => {
    change = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  client.setQueryData(["inventario", "processo"], { arquivo: "sintetico" });
  client.setQueryData(["matriz-provas", "processo"], ["sintetico"]);
  let finish!: (value: string) => void;
  const pending = client
    .fetchQuery({
      queryKey: ["inventario", "outro"],
      queryFn: () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        }),
    })
    .catch(() => undefined);
  act(() => change("SIGNED_OUT", null));
  expect(client.getQueryData(["inventario", "processo"])).toBeUndefined();
  expect(client.getQueryData(["matriz-provas", "processo"])).toBeUndefined();
  act(() => change("SIGNED_IN", candidate));
  finish("resposta antiga");
  await pending;
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  expect(client.getQueryData(["inventario", "processo"])).toBeUndefined();
  expect(client.getQueryData(["inventario", "outro"])).toBeUndefined();
  unmount();
  client.clear();
});
