// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "usuario" },
    profile: { id: "usuario", company_id: "empresa" },
    isAuthenticated: true,
    loading: false,
    hasProfileError: false,
  }),
}));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcess: () => ({ data: { id: "caso-sintetico", title: "Caso sintético", status: "ativo" } }),
  useProcessEvents: () => ({ data: [] }),
  useProcessParties: () => ({ data: [] }),
  useProcessFees: () => ({ data: [] }),
}));
vi.mock("@/modules/legal-process/pages/ProcessReconciliationNotice", () => ({
  ProcessReconciliationNotice: () => null,
}));
vi.mock("@/modules/legal-process/components/ConfirmedDeadlinesPanel", () => ({
  ConfirmedDeadlinesPanel: () => null,
}));
vi.mock("@/modules/legal-process/components/AutosViewer", () => ({ AutosViewer: () => null }));
vi.mock("@/modules/legal-process/components/EvidenceMatrixTab", () => ({
  EvidenceMatrixTab: () => null,
}));
vi.mock("@/modules/legal-process/components/DebateRoomTab", () => ({
  DebateRoomTab: () => <p>Conteúdo do debate</p>,
}));
vi.mock("@/modules/legal-process/components/InventoryTab", () => ({ InventoryTab: () => null }));
vi.mock("@/modules/ai/agents/process/components/ProcessAgentWidget", () => ({
  ProcessAgentWidget: () => null,
}));

import { ProcessDetailsPage } from "../src/modules/legal-process/pages/ProcessDetailsPage";

function renderFicha(url: string) {
  const root = createRootRoute();
  const detail = createRoute({
    getParentRoute: () => root,
    path: "/processos/$processId",
    component: ProcessDetailsPage,
  });
  const router = createRouter({
    routeTree: root.addChildren([detail]),
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
});

describe("abas da ficha de processo", () => {
  it.each(["", "?aba=", "?aba=inexistente", "?aba=123", "?aba=%5B%22debate%22%5D"])(
    "seleciona movimentações para URL sem aba válida %s",
    async (search) => {
      renderFicha(`/processos/caso-sintetico${search}`);
      await screen.findByRole("tab", { name: "Movimentações" });
      expect(screen.getByRole("tab", { name: "Movimentações" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      expect(screen.getByRole("tabpanel")).toHaveTextContent("Nenhuma movimentação registrada");
    },
  );

  it("sincroniza seleção manual e navegação externa preservando busca e fragmento", async () => {
    const router = renderFicha("/processos/caso-sintetico?aba=debate&origem=lista#resumo");
    expect(await screen.findByRole("tab", { name: "Debate" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Conteúdo do debate");
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Movimentações" }), {
      button: 0,
      ctrlKey: false,
    });
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Movimentações" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Nenhuma movimentação registrada");
    expect(router.state.location.search).toMatchObject({ aba: "events", origem: "lista" });
    expect(router.state.location.hash).toBe("resumo");
    expect(router.state.location.href).toContain("#resumo");
    await router.navigate({
      to: "/processos/$processId",
      params: { processId: "caso-sintetico" },
      search: { aba: "debate", origem: "outra" },
      hash: "provas",
    });
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Debate" })).toHaveAttribute("aria-selected", "true"),
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Conteúdo do debate");
  });
  it("volta a movimentações quando o router recebe uma aba inválida", async () => {
    const router = renderFicha("/processos/caso-sintetico?aba=debate");
    await screen.findByRole("tab", { name: "Debate" });
    await router.navigate({
      to: "/processos/$processId",
      params: { processId: "caso-sintetico" },
      search: { aba: "invalida" },
    });
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Movimentações" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
  });
});
