// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const state = vi.hoisted(() => ({
  identity: "a",
  subjectFailure: false,
  retrySubjects: vi.fn(),
  listeners: new Set<() => void>(),
  filters: vi.fn(),
}));
vi.mock("@/hooks/use-auth", async () => {
  const { useSyncExternalStore } = await import("react");
  return { useAuth: () => {
    const id = useSyncExternalStore(
      (listener) => { state.listeners.add(listener); return () => state.listeners.delete(listener); },
      () => state.identity,
    );
    return { user: { id }, profile: { id, company_id: "empresa-" + id },
      isAuthenticated: true, loading: false, hasProfileError: false };
  } };
});
vi.mock("@/modules/legal-process/hooks/use-process", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    useProcessIdentity: () => {
      const id = useSyncExternalStore(
        (listener) => { state.listeners.add(listener); return () => state.listeners.delete(listener); },
        () => state.identity,
      );
      return { userId: id, companyId: "empresa-" + id, ready: true };
    },
    useProcessListPage: (filters: unknown) => {
      state.filters(filters);
      return { data: { items: [{ id: "caso", title: "Caso sintético", status: "active" }], total: 1 },
        isLoading: false, isError: false, isFetching: false };
    },
    useProcessSubjects: () => {
      const failed = useSyncExternalStore(
        (listener) => { state.listeners.add(listener); return () => state.listeners.delete(listener); },
        () => state.subjectFailure,
      );
      return {
        data: [{ id: "assunto-a", name: "Assunto sintético" }],
        isSuccess: !failed, isError: failed, error: failed ? new Error("Falha sintética") : null,
        refetch: state.retrySubjects,
      };
    },
    useProcessResponsibles: () => ({ data: [{ id: "responsavel-a", full_name: "Responsável sintético" }], isSuccess: true }),
    useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
    useProcess: () => ({ data: { id: "caso", title: "Caso sintético", status: "active" } }),
    useProcessEvents: () => ({ data: [] }),
    useProcessParties: () => ({ data: [] }),
    useProcessFees: () => ({ data: [] }),
  };
});
vi.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({ ProcessFormDialog: () => null }));
vi.mock("@/modules/legal-process/pages/ProcessReconciliationNotice", () => ({ ProcessReconciliationNotice: () => null }));
vi.mock("@/modules/legal-process/components/ConfirmedDeadlinesPanel", () => ({ ConfirmedDeadlinesPanel: () => null }));
vi.mock("@/modules/legal-process/components/AutosViewer", () => ({ AutosViewer: () => null }));
vi.mock("@/modules/legal-process/components/EvidenceMatrixTab", () => ({ EvidenceMatrixTab: () => null }));
vi.mock("@/modules/legal-process/components/DebateRoomTab", () => ({ DebateRoomTab: () => null }));
vi.mock("@/modules/legal-process/components/InventoryTab", () => ({ InventoryTab: () => <p>Inventário do caso</p> }));
vi.mock("@/modules/ai/agents/process/components/ProcessAgentWidget", () => ({ ProcessAgentWidget: () => null }));
vi.mock("@/components/ui/select", () => ({
  Select: ({ value, onValueChange, children, disabled }: {
    value: string; onValueChange: (v: string) => void; children: ReactNode; disabled?: boolean;
  }) => <select value={value || "all"} disabled={disabled} onChange={(e) => onValueChange(e.target.value)}>{children}</select>,
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => <option value={value}>{children}</option>,
}));

import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";
import { ProcessDetailsPage } from "@/modules/legal-process/pages/ProcessDetailsPage";
import { clearProcessListContext } from "@/modules/legal-process/pages/process-list-context";

function mountRouter() {
  const root = createRootRoute();
  const list = createRoute({ getParentRoute: () => root, path: "/processos", component: ProcessesListPage });
  const detail = createRoute({ getParentRoute: () => root, path: "/processos/$processId", component: ProcessDetailsPage });
  const router = createRouter({
    routeTree: root.addChildren([list, detail]),
    history: createMemoryHistory({ initialEntries: ["/processos"] }),
  });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
  clearProcessListContext();
  state.identity = "a";
  state.subjectFailure = false;
  state.retrySubjects.mockReset();
  state.filters.mockClear();
});

describe("navegação lista e ficha", () => {
  it("preserva o contexto em voltar, avançar e voltar, incluindo alterações na lista", async () => {
    const router = mountRouter();
    fireEvent.change(await screen.findByLabelText("Buscar processos por título ou número"), {
      target: { value: "busca reservada" },
    });
    fireEvent.click(screen.getByRole("link", { name: "Caso sintético" }));
    await screen.findByRole("heading", { name: "Caso sintético" });
    act(() => router.history.back());
    expect(await screen.findByLabelText("Buscar processos por título ou número")).toHaveValue("busca reservada");
    fireEvent.change(screen.getByLabelText("Buscar processos por título ou número"), {
      target: { value: "busca atualizada" },
    });
    act(() => router.history.forward());
    await screen.findByRole("heading", { name: "Caso sintético" });
    expect(router.state.location.href).not.toContain("busca");
    act(() => router.history.back());
    expect(await screen.findByLabelText("Buscar processos por título ou número")).toHaveValue("busca atualizada");
  }, 15_000);

  it("permite tentar novamente e remover apenas assunto quando o catálogo falha", async () => {
    mountRouter();
    await screen.findByLabelText("Buscar processos por título ou número");
    fireEvent.change(screen.getAllByRole("combobox")[3]!, { target: { value: "assunto-a" } });
    act(() => { state.subjectFailure = true; state.listeners.forEach((listener) => listener()); });
    expect(await screen.findByText("Filtro de assunto ainda aplicado — Assunto sintético.")).toBeInTheDocument();
    expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ subject: "assunto-a" });
    state.retrySubjects.mockImplementation(() => {
      state.subjectFailure = false;
      state.listeners.forEach((listener) => listener());
    });
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente assuntos" }));
    expect(state.retrySubjects).toHaveBeenCalledOnce();
    expect(screen.getAllByRole("combobox")[3]).toHaveValue("assunto-a");
    act(() => { state.subjectFailure = true; state.listeners.forEach((listener) => listener()); });
    fireEvent.click(screen.getByRole("button", { name: "Remover filtro de assunto" }));
    expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ subject: undefined });
    expect(screen.queryByRole("button", { name: "Remover filtro de assunto" })).not.toBeInTheDocument();
    act(() => { state.subjectFailure = false; state.listeners.forEach((listener) => listener()); });
    expect(screen.getAllByRole("combobox")[3]).toHaveValue("all");
  });

  it.each([
    { campo: "responsável", index: 2, value: "responsavel-a", key: "responsible_id" },
    { campo: "assunto", index: 3, value: "assunto-a", key: "subject" },
  ])("restaura $campo selecionado e enviado à consulta", async ({ index, value, key }) => {
    const router = mountRouter();
    await screen.findByLabelText("Buscar processos por título ou número");
    fireEvent.change(screen.getAllByRole("combobox")[index]!, { target: { value } });
    await waitFor(() => expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ [key]: value }));
    fireEvent.click(screen.getByRole("link", { name: "Caso sintético" }));
    await screen.findByRole("heading", { name: "Caso sintético" });
    expect(router.state.location.href).not.toContain(value);
    fireEvent.click(screen.getByRole("link", { name: "Voltar para processos" }));
    await screen.findByLabelText("Buscar processos por título ou número");
    expect(screen.getAllByRole("combobox")[index]).toHaveValue(value);
    await waitFor(() => expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ [key]: value }));
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getAllByRole("combobox")[index]).toHaveValue("all");
    expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ [key]: undefined });
  });

  it("restaura os limites inclusivos do prazo aplicado pelo histórico", async () => {
    const router = mountRouter();
    await screen.findByLabelText("Data inicial");
    fireEvent.change(screen.getByLabelText("Data inicial"), { target: { value: "2028-02-01" } });
    fireEvent.change(screen.getByLabelText("Data final"), { target: { value: "2028-02-29" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
    const deadline = { prazo_confirmado_de: "2028-02-01", prazo_confirmado_ate: "2028-02-29" };
    await waitFor(() => expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ deadline }));
    fireEvent.click(screen.getByRole("link", { name: "Caso sintético" }));
    await screen.findByRole("heading", { name: "Caso sintético" });
    expect(router.state.location.href).not.toContain("2028-02");
    act(() => router.history.back());
    expect(await screen.findByLabelText("Data inicial")).toHaveValue(deadline.prazo_confirmado_de);
    expect(screen.getByLabelText("Data final")).toHaveValue(deadline.prazo_confirmado_ate);
    expect(screen.getByText("Filtro aplicado — 2028-02-01 até 2028-02-29.")).toBeInTheDocument();
    await waitFor(() => expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ deadline }));
    fireEvent.click(screen.getByRole("button", { name: "Limpar prazo" }));
    expect(screen.getByLabelText("Data inicial")).toHaveValue("");
    expect(screen.getByLabelText("Data final")).toHaveValue("");
    expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ deadline: undefined });
  });

  it.each(["link", "histórico"] as const)("restaura filtros ao retornar pelo %s sem expor busca na URL", async (mode) => {
    const router = mountRouter();
    const search = await screen.findByLabelText("Buscar processos por título ou número");
    fireEvent.change(search, { target: { value: "termo reservado" } });
    fireEvent.change(screen.getByLabelText("Filtrar por tribunal"), { target: { value: "TJ sintético" } });
    fireEvent.change(screen.getAllByRole("combobox")[0]!, { target: { value: "active" } });
    fireEvent.click(screen.getByRole("link", { name: "Caso sintético" }));
    await screen.findByRole("heading", { name: "Caso sintético" });
    expect(router.state.location.href).not.toContain("reservado");
    if (mode === "link") fireEvent.click(screen.getByRole("link", { name: "Voltar para processos" }));
    else act(() => router.history.back());
    expect(await screen.findByLabelText("Buscar processos por título ou número")).toHaveValue("termo reservado");
    expect(screen.getByLabelText("Filtrar por tribunal")).toHaveValue("TJ sintético");
    expect(screen.getAllByRole("combobox")[0]).toHaveValue("active");
    await waitFor(() => expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({
      search: "termo reservado", court: "TJ sintético", status: "active",
    }));
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByLabelText("Buscar processos por título ou número")).toHaveValue("");
  }, 15_000);

  it("descarta o contexto ao trocar de empresa e abre inventário pela ficha", async () => {
    const router = mountRouter();
    fireEvent.change(await screen.findByLabelText("Buscar processos por título ou número"), {
      target: { value: "termo reservado" },
    });
    fireEvent.click(screen.getByRole("link", { name: "Caso sintético" }));
    await screen.findByRole("heading", { name: "Caso sintético" });
    fireEvent.click(screen.getByRole("button", { name: "Documentos" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: "Inventário" })).toHaveAttribute("aria-selected", "true"));
    expect(await screen.findByText("Inventário do caso")).toBeInTheDocument();
    expect(router.state.location.search).toMatchObject({ aba: "inventario" });
    act(() => { state.identity = "b"; state.listeners.forEach((listener) => listener()); });
    fireEvent.click(screen.getByRole("link", { name: "Voltar para processos" }));
    expect(await screen.findByLabelText("Buscar processos por título ou número")).toHaveValue("");
  });
});
