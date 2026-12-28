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
    factor: vi.fn().mockResolvedValue(null),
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
vi.mock("@/services/auth/passkeys", async (original) => ({
  ...(await original<typeof import("@/services/auth/passkeys")>()),
  requiredTotpFactor: mocks.factor,
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
import { useAuth } from "@/hooks/use-auth";

function deferredInitialSession() {
  const candidate = { user: { id: "late" }, access_token: "synthetic" };
  let resolve!: (value: { data: { session: typeof candidate }; error: null }) => void;
  let change!: (event: string, session: typeof candidate | null) => void;
  mocks.getSession.mockReset().mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  mocks.verify.mockReset().mockResolvedValue(true);
  mocks.onAuthStateChange.mockReset().mockImplementation((callback) => {
    change = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useAuth(), { wrapper });
  return {
    ...hook,
    candidate,
    client,
    resolve: () => resolve({ data: { session: candidate }, error: null }),
    change: (event: string, session: typeof candidate | null) => change(event, session),
  };
}

it("limita SIGNED_IN com fator pendente e só libera após confirmação", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  let finishFactor!: (value: string | null) => void;
  mocks.factor.mockReturnValueOnce(
    new Promise((resolve) => {
      finishFactor = resolve;
    }),
  );
  try {
    await act(async () => {
      hook.change("SIGNED_IN", { user: { id: "b" }, access_token: "b" });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(finishFactor).toBeDefined();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(hook.result.current.loading).toBe(false);
    expect(hook.result.current.isAuthenticated).toBe(false);
    expect(mocks.verify).not.toHaveBeenCalled();
    await act(async () => {
      finishFactor(null);
    });
    expect(hook.result.current.user?.id).toBe("b");
    expect(mocks.verify).toHaveBeenCalledWith("b", expect.any(Function), "b");
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it("limita a troca A para B e ignora fator tardio após logout", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  let finishFactor!: (value: string | null) => void;
  try {
    await act(async () => {
      hook.resolve();
    });
    expect(hook.result.current.user?.id).toBe("late");
    mocks.factor.mockReturnValueOnce(
      new Promise((resolve) => {
        finishFactor = resolve;
      }),
    );
    await act(async () => {
      hook.change("TOKEN_REFRESHED", { user: { id: "b" }, access_token: "b" });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(finishFactor).toBeDefined();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(hook.result.current.loading).toBe(false);
    expect(hook.result.current.isAuthenticated).toBe(false);
    await act(async () => {
      hook.change("SIGNED_OUT", null);
      finishFactor(null);
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.isAuthenticated).toBe(false);
    expect(mocks.verify.mock.calls.some(([id]) => id === "b")).toBe(false);
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it.each(["getSession", "INITIAL_SESSION"])(
  "limita a espera do fator pendente via %s sem liberar a sessão",
  async (source) => {
    vi.useFakeTimers();
    const hook = deferredInitialSession();
    let finishFactor!: (value: string | null) => void;
    mocks.factor.mockReturnValueOnce(
      new Promise((resolve) => {
        finishFactor = resolve;
      }),
    );
    try {
      await act(async () => {
        if (source === "getSession") hook.resolve();
        else {
          hook.change("INITIAL_SESSION", hook.candidate);
          await vi.advanceTimersByTimeAsync(0);
        }
      });
      expect(finishFactor).toBeDefined();
      expect(hook.result.current.loading).toBe(true);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2500);
      });
      expect(hook.result.current.loading).toBe(false);
      expect(hook.result.current.isAuthenticated).toBe(false);
      expect(hook.client.getQueryData(["session"])).toBeNull();
      expect(mocks.verify).not.toHaveBeenCalled();
      await act(async () => {
        finishFactor(null);
      });
      expect(hook.result.current.user?.id).toBe("late");
      expect(mocks.verify).toHaveBeenCalledTimes(1);
    } finally {
      hook.unmount();
      hook.client.clear();
      vi.useRealTimers();
    }
  },
);

it("ignora getSession antigo depois de um evento de entrada de outra identidade", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  try {
    const b = { user: { id: "b" }, access_token: "b" };
    await act(async () => {
      hook.change("SIGNED_IN", b);
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.user?.id).toBe("b");
    await act(async () => {
      hook.resolve();
    });
    expect(hook.result.current.user?.id).toBe("b");
    expect(mocks.verify.mock.calls.some(([id]) => id === "late")).toBe(false);
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it("ignora o timer de logout que executa depois da entrada de B", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  try {
    await act(async () => {
      hook.resolve();
    });
    expect(hook.result.current.user?.id).toBe("late");
    await act(async () => {
      hook.change("SIGNED_OUT", null);
      hook.change("SIGNED_IN", { user: { id: "b" }, access_token: "b" });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.user?.id).toBe("b");
    expect(hook.client.getQueryData<{ user: { id: string } }>(["session"])?.user.id).toBe("b");
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it("descarta perfis em cache ao trocar A por B na mesma empresa", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  try {
    await act(async () => {
      hook.resolve();
    });
    const company = "empresa-a";
    hook.client.setQueryData(["profile", "late"], { id: "late", company_id: company });
    hook.client.setQueryData(["profile", "b"], {
      id: "b",
      company_id: company,
      permissions: ["antiga"],
    });
    hook.client.setQueryData(["processos", company], ["dados de A"]);
    let confirmB!: (value: boolean) => void;
    mocks.verify.mockReturnValueOnce(
      new Promise((resolve) => {
        confirmB = resolve;
      }),
    );
    await act(async () => {
      hook.change("SIGNED_IN", { user: { id: "b" }, access_token: "b" });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.isAuthenticated).toBe(false);
    expect(hook.client.getQueryData(["profile", "late"])).toBeUndefined();
    expect(hook.client.getQueryData(["profile", "b"])).toBeUndefined();
    expect(hook.client.getQueryData(["processos", company])).toBeUndefined();
    await act(async () => {
      confirmB(true);
    });
    expect(hook.result.current.user?.id).toBe("b");
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it("descarta a tentativa de reconexão após invalidação local", async () => {
  const hook = deferredInitialSession();
  try {
    mocks.verify.mockRejectedValueOnce(new Error("offline"));
    await act(async () => {
      hook.resolve();
    });
    expect(hook.result.current.verificationUnavailable).toBe(true);
    await act(async () => {
      window.dispatchEvent(new Event("dz23:legacy-session-invalidated"));
      window.dispatchEvent(new Event("online"));
    });
    expect(hook.result.current.isAuthenticated).toBe(false);
    expect(mocks.verify).toHaveBeenCalledTimes(1);
  } finally {
    hook.unmount();
    hook.client.clear();
  }
});

it("verifica a resposta inicial tardia após o timeout visual", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  try {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(hook.result.current.loading).toBe(false);
    expect(hook.result.current.isAuthenticated).toBe(false);
    await act(async () => {
      hook.resolve();
    });
    expect(hook.result.current.user?.id).toBe("late");
    expect(mocks.verify).toHaveBeenCalledWith("late", expect.any(Function), "synthetic");
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it("aceita INITIAL_SESSION após timeout pela verificação normal", async () => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  try {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    await act(async () => {
      hook.change("INITIAL_SESSION", hook.candidate);
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.user?.id).toBe("late");
    await act(async () => {
      hook.resolve();
    });
    expect(mocks.verify).toHaveBeenCalledTimes(1);
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

it.each(["SIGNED_OUT", "SIGNED_IN"])("ignora inicialização tardia após %s", async (event) => {
  vi.useFakeTimers();
  const hook = deferredInitialSession();
  try {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    const other = { user: { id: "other" }, access_token: "other" };
    await act(async () => {
      hook.change(event, event === "SIGNED_OUT" ? null : other);
      await vi.advanceTimersByTimeAsync(0);
    });
    await act(async () => {
      hook.change("INITIAL_SESSION", hook.candidate);
      hook.resolve();
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.user?.id ?? null).toBe(event === "SIGNED_OUT" ? null : "other");
    expect(mocks.verify.mock.calls.some(([id]) => id === "late")).toBe(false);
  } finally {
    hook.unmount();
    hook.client.clear();
    vi.useRealTimers();
  }
});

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
