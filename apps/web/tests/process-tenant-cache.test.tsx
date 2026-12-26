import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: {
    user: { id: "user-a" },
    profile: { id: "user-a", company_id: "company-a" },
    loading: false,
    isAuthenticated: true,
    hasProfileError: false,
  } as {
    user: { id: string } | null;
    profile: { id: string; company_id: string } | null;
    loading: boolean;
    isAuthenticated: boolean;
    hasProfileError: boolean;
  },
  service: {
    listProcesses: vi.fn(),
    listProcessPage: vi.fn(),
    archiveProcess: vi.fn(),
    getResponsibles: vi.fn(),
    getProcess: vi.fn(),
    getParties: vi.fn(),
    getEvents: vi.fn(),
    getReminders: vi.fn(),
    getFees: vi.fn(),
  },
  request: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => mocks.auth }));
vi.mock("../src/modules/legal-process/services/process-service", () => ({
  processService: mocks.service,
  ProcessMutationUncertainError: class extends Error {},
}));
vi.mock("@/services/api-client", () => ({
  ApiClientError: class extends Error {
    constructor(
      readonly kind: string,
      message: string,
    ) {
      super(message);
    }
  },
  apiRequest: mocks.request,
}));

import {
  useProcesses,
  useProcessListPage,
  useProcessIdentity,
  useArchiveProcess,
  useProcess,
  useProcessParties,
  useProcessEvents,
  useProcessReminders,
  useProcessFees,
  useProcessClasses,
  useProcessSubjects,
  useProcessResponsibles,
} from "../src/modules/legal-process/hooks/use-process";

let client: QueryClient;
function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
function useQueries() {
  return [
    useProcesses(),
    useProcess("case-1"),
    useProcessParties("case-1"),
    useProcessEvents("case-1"),
    useProcessReminders("case-1"),
    useProcessFees("case-1"),
    useProcessClasses(),
    useProcessSubjects(),
    useProcessResponsibles(),
  ];
}
beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  mocks.auth.user = { id: "user-a" };
  mocks.auth.profile = { id: "user-a", company_id: "company-a" };
  mocks.auth.loading = false;
  mocks.auth.isAuthenticated = true;
  mocks.auth.hasProfileError = false;
  for (const fn of Object.values(mocks.service)) fn.mockReset().mockResolvedValue(["synthetic-a"]);
  mocks.request.mockReset().mockResolvedValue(["synthetic-a"]);
  mocks.service.getResponsibles.mockImplementation(() =>
    mocks.request("/api/v1/usuarios/responsaveis"),
  );
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("isolamento de consultas de processos", () => {
  it("nao consulta sem sessao, perfil correspondente ou empresa", () => {
    mocks.auth.user = null;
    mocks.auth.profile = null;
    mocks.auth.isAuthenticated = false;
    const view = renderHook(useQueries, { wrapper });
    expect(view.result.current.every((q) => q.fetchStatus === "idle")).toBe(true);
    expect(Object.values(mocks.service).every((fn) => fn.mock.calls.length === 0)).toBe(true);
    expect(mocks.request).not.toHaveBeenCalled();
    mocks.auth.user = { id: "user-b" };
    mocks.auth.profile = { id: "user-a", company_id: "company-a" };
    mocks.auth.isAuthenticated = true;
    view.rerender();
    expect(view.result.current.every((q) => q.fetchStatus === "idle")).toBe(true);
    expect(mocks.request).not.toHaveBeenCalled();
  });

  it("separa dados por empresa e nao reutiliza resultados da anterior", async () => {
    const view = renderHook(useQueries, { wrapper });
    await waitFor(() => expect(view.result.current[0]?.data).toEqual(["synthetic-a"]));
    await waitFor(() => expect(view.result.current[8]?.data).toEqual(["synthetic-a"]));
    let finish!: (value: string[]) => void;
    const deferred = new Promise<string[]>((resolve) => {
      finish = resolve;
    });
    for (const fn of Object.values(mocks.service)) fn.mockReturnValue(deferred);
    mocks.request.mockReturnValue(deferred);
    mocks.auth.profile = { id: "user-a", company_id: "company-b" };
    view.rerender();
    expect(view.result.current.slice(0, 6).every((q) => q.data === undefined)).toBe(true);
    expect(view.result.current[8]?.data).toBeUndefined();
    await act(async () => {
      finish(["synthetic-b"]);
      await deferred;
    });
    await waitFor(() => expect(view.result.current[0]?.data).toEqual(["synthetic-b"]));
    expect(client.getQueryData(["process", "user-a", "company-a", "case-1"])).toEqual([
      "synthetic-a",
    ]);
    expect(client.getQueryData(["process", "user-a", "company-b", "case-1"])).toEqual([
      "synthetic-b",
    ]);
  });
});

describe("escopo da lista paginada", () => {
  it("expoe a identidade validada e rejeita escopo de outra empresa", async () => {
    client.setQueryData(["processes", "list-page", "user-a:company-b", {}], ["foreign"]);
    const view = renderHook(
      () => ({
        identity: useProcessIdentity(),
        page: useProcessListPage({}, "user-a:company-b"),
      }),
      { wrapper },
    );
    expect(view.result.current.identity).toEqual({
      userId: "user-a",
      companyId: "company-a",
      ready: true,
    });
    expect(view.result.current.page.data).toBeUndefined();
    expect(view.result.current.page.fetchStatus).toBe("idle");
    await act(async () => {
      await view.result.current.page.refetch();
    });
    expect(mocks.service.listProcessPage).not.toHaveBeenCalled();
  });

  it("bloqueia escopo mesmo preenchido sem sessao ou com perfil divergente", async () => {
    mocks.auth.user = null;
    mocks.auth.isAuthenticated = false;
    const view = renderHook(() => useProcessListPage({}, "user-a:company-a"), { wrapper });
    expect(view.result.current.fetchStatus).toBe("idle");
    await act(async () => {
      await view.result.current.refetch();
    });
    mocks.auth.user = { id: "user-b" };
    mocks.auth.isAuthenticated = true;
    view.rerender();
    expect(view.result.current.fetchStatus).toBe("idle");
    expect(mocks.service.listProcessPage).not.toHaveBeenCalled();
  });

  it("consulta apenas o escopo correspondente e bloqueia na troca de empresa", async () => {
    const view = renderHook(() => useProcessListPage({}, "user-a:company-a"), { wrapper });
    await waitFor(() => expect(view.result.current.data).toEqual(["synthetic-a"]));
    mocks.auth.profile = { id: "user-a", company_id: "company-b" };
    view.rerender();
    expect(view.result.current.data).toBeUndefined();
    expect(view.result.current.fetchStatus).toBe("idle");
    expect(mocks.service.listProcessPage).toHaveBeenCalledTimes(1);
  });
});

describe("operacoes durante troca de identidade", () => {
  it("cancela mutacao e ignora conclusao tardia ao trocar empresa", async () => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    mocks.service.archiveProcess.mockReturnValue(pending);
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const view = renderHook(() => useArchiveProcess(), { wrapper });
    let result!: Promise<unknown>;
    act(() => {
      result = view.result.current.mutateAsync("case-1").catch((error) => error);
    });
    await waitFor(() => expect(mocks.service.archiveProcess).toHaveBeenCalledOnce());
    const scope = mocks.service.archiveProcess.mock.calls[0]?.[1] as { signal: AbortSignal };
    mocks.auth.profile = { id: "user-a", company_id: "company-b" };
    view.rerender();
    expect(scope.signal.aborted).toBe(true);
    await act(async () => {
      finish();
      await result;
    });
    expect(await result).toMatchObject({ kind: "aborted" });
    expect(invalidate).not.toHaveBeenCalled();
  });
});

it("nao permite refetch de lista desabilitada", async () => {
  const view = renderHook(() => useProcesses({}, false), { wrapper });
  await act(async () => {
    await view.result.current.refetch();
  });
  expect(mocks.service.listProcesses).not.toHaveBeenCalled();
});

it("descarta detalhe tardio apos troca de empresa", async () => {
  let finish!: (value: string[]) => void;
  const pending = new Promise<string[]>((resolve) => {
    finish = resolve;
  });
  mocks.service.getProcess.mockReturnValueOnce(pending).mockResolvedValueOnce(["company-b"]);
  const view = renderHook(() => useProcess("case-1"), { wrapper });
  await waitFor(() => expect(mocks.service.getProcess).toHaveBeenCalledOnce());
  const scope = mocks.service.getProcess.mock.calls[0]?.[1] as { signal: AbortSignal };
  mocks.auth.profile = { id: "user-a", company_id: "company-b" };
  view.rerender();
  expect(scope.signal.aborted).toBe(true);
  await waitFor(() => expect(view.result.current.data).toEqual(["company-b"]));
  await act(async () => {
    finish(["company-a"]);
    await pending;
  });
  expect(view.result.current.data).toEqual(["company-b"]);
});
