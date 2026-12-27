import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider, onlineManager } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/modules/legal-process/hooks/use-process", async () => {
  const { useQuery } = await import("@tanstack/react-query");
  return {
    useProcessIdentity: () => ({ userId: "a", companyId: "empresa", ready: true }),
    useProcessListPage: () => useQuery({ queryKey: ["lista-teste"], queryFn: state.request }),
    useProcessSubjects: () => ({ data: [], isSuccess: true, isError: false, isLoading: false }),
    useProcessResponsibles: () => ({ data: [] }),
    useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
  };
});
vi.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: () => null,
}));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

import { ProcessesListPage } from "../src/modules/legal-process/pages/ProcessesListPage";

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  state.request.mockReset();
});

describe("consulta de processos pausada sem conexão", () => {
  it.each([
    { items: [{ id: "caso-teste", title: "Caso sintético" }], total: 1, result: "Caso sintético" },
    { items: [], total: 0, result: "Nenhum processo autorizado foi encontrado." },
  ])("retoma a consulta e apresenta $result", async ({ items, total, result }) => {
    onlineManager.setOnline(false);
    state.request.mockResolvedValue({ items, total });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    render(
      <QueryClientProvider client={client}>
        <ProcessesListPage />
      </QueryClientProvider>,
    );
    expect(screen.getByText(/Sem conexão com o serviço/)).toBeTruthy();
    expect(screen.queryByText("Nenhum processo autorizado foi encontrado.")).toBeNull();
    expect(state.request).not.toHaveBeenCalled();
    act(() => onlineManager.setOnline(true));
    await waitFor(() => expect(screen.getByText(result)).toBeTruthy());
    expect(screen.queryByText(/Sem conexão com o serviço/)).toBeNull();
    expect(state.request).toHaveBeenCalledOnce();
    client.clear();
  });
});
