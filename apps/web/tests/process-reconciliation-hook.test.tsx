import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import {
  focusManager,
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  identity: {
    user: { id: "a" },
    profile: { id: "a", company_id: "company-a" },
    loading: false,
    isAuthenticated: true,
    hasProfileError: false,
  },
  reconcile: vi.fn(),
  acknowledge: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => state.identity }));
vi.mock("../src/modules/legal-process/services/process-service", () => ({
  processService: { reconcile: state.reconcile, acknowledge: state.acknowledge },
  ProcessMutationUncertainError: class extends Error {},
}));
import {
  useAcknowledgeProcessReceipt,
  useProcessReconciliation,
} from "../src/modules/legal-process/hooks/use-process";

afterEach(() => {
  cleanup();
  focusManager.setFocused(undefined);
  onlineManager.setOnline(true);
  state.reconcile.mockReset();
  state.acknowledge.mockReset();
});

it("consulta somente por ação manual e preserva resultados no contexto original", async () => {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnMount: "always",
        refetchOnWindowFocus: "always",
        refetchOnReconnect: "always",
      },
    },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const receipt = [{ operacao_id: "op-a", estado: "CONCLUIDO" }];
  state.reconcile.mockResolvedValue(receipt);
  const { result, rerender, unmount } = renderHook(
    () => {
      const { data, refetch } = useProcessReconciliation();
      return { data, refetch };
    },
    { wrapper },
  );
  await act(async () => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
    onlineManager.setOnline(false);
    onlineManager.setOnline(true);
  });
  expect(state.reconcile).not.toHaveBeenCalled();
  await act(async () => {
    await result.current.refetch();
  });
  expect(state.reconcile).toHaveBeenCalledOnce();
  await waitFor(() => expect(result.current.data).toEqual(receipt));
  state.identity.user.id = "b";
  state.identity.profile = { id: "b", company_id: "company-b" };
  rerender();
  expect(result.current.data).toBeUndefined();
  expect(state.reconcile).toHaveBeenCalledOnce();
  unmount();
  state.identity.user.id = "a";
  state.identity.profile = { id: "a", company_id: "company-a" };
  const remounted = renderHook(
    () => {
      const { data, refetch } = useProcessReconciliation();
      return { data, refetch };
    },
    { wrapper },
  );
  await waitFor(() => expect(remounted.result.current.data).toEqual(receipt));
  expect(state.reconcile).toHaveBeenCalledOnce();
  remounted.unmount();
  client.clear();
});

it("reconhece somente o recibo selecionado após sucesso da ação manual", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const receipts = [
    { operacao_id: "op-a", estado: "CONCLUIDO" },
    { operacao_id: "op-b", estado: "REJEITADO" },
  ];
  state.reconcile.mockResolvedValue(receipts);
  state.acknowledge.mockResolvedValue(undefined);
  const { result, unmount } = renderHook(
    () => {
      const query = useProcessReconciliation();
      const mutation = useAcknowledgeProcessReceipt();
      return { data: query.data, refetch: query.refetch, acknowledge: mutation.mutateAsync };
    },
    { wrapper },
  );
  await act(async () => {
    await result.current.refetch();
  });
  await waitFor(() => expect(result.current.data).toEqual(receipts));
  state.acknowledge.mockRejectedValueOnce(new Error("falha"));
  await act(async () => {
    await expect(result.current.acknowledge("op-a")).rejects.toThrow("falha");
  });
  expect(result.current.data).toEqual(receipts);
  await act(async () => {
    await result.current.acknowledge("op-a");
  });
  await waitFor(() => expect(result.current.data).toEqual([receipts[1]]));
  expect(state.acknowledge).toHaveBeenLastCalledWith(
    expect.objectContaining({ userId: "a", companyId: "company-a" }),
    "op-a",
  );
  unmount();
  client.clear();
});
