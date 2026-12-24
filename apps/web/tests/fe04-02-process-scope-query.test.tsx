import { cleanup, render, renderHook, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  useProcessListPage,
  useProcessResponsibles,
} from "@/modules/legal-process/hooks/use-process";
import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

const mocks = vi.hoisted(() => ({
  identity: { user: { id: "a" }, profile: { company_id: "empresa-a" }, loading: false },
  request: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => mocks.identity }));
vi.mock("@/services/api-client", () => ({
  apiRequest: mocks.request,
  ApiClientError: class extends Error {},
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: () => null,
}));
vi.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: ReactNode }) => children,
}));

function clientWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return {
    client,
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  };
}
afterEach(() => {
  cleanup();
  mocks.request.mockReset();
  mocks.identity = {
    user: { id: "a" },
    profile: { company_id: "empresa-a" },
    loading: false,
  };
});

describe("cache de processos por identidade", () => {
  it("não reutiliza lista nem responsáveis de A enquanto B carrega", async () => {
    const { client, wrapper } = clientWrapper();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    mocks.request.mockImplementation(async (path: string) => {
      const company = mocks.identity.profile.company_id;
      if (company === "empresa-b") await gate;
      return path.includes("responsaveis")
        ? [{ id: company, full_name: company }]
        : { items: [{ id: company, title: company }], total: 1 };
    });
    const { result, rerender } = renderHook(
      () => {
        const scope = `${mocks.identity.user.id}:${mocks.identity.profile.company_id}`;
        return { list: useProcessListPage({}, scope), owners: useProcessResponsibles() };
      },
      { wrapper },
    );
    await waitFor(() => {
      expect(result.current.list.data?.items[0]?.id).toBe("empresa-a");
      expect(result.current.owners.data?.[0]?.id).toBe("empresa-a");
    });
    mocks.identity = { user: { id: "b" }, profile: { company_id: "empresa-b" }, loading: false };
    rerender();
    expect(result.current.list.data).toBeUndefined();
    expect(result.current.owners.data).toBeUndefined();
    release();
    await waitFor(() => {
      expect(result.current.list.data?.items[0]?.id).toBe("empresa-b");
      expect(result.current.owners.data?.[0]?.id).toBe("empresa-b");
    });
    expect(client.getQueryData(["processes", "list-page", "a:empresa-a", {}])).toBeDefined();
    expect(client.getQueryData(["process-responsibles", "b", "empresa-b"])).toBeDefined();
    client.clear();
  });

  it.each([null, 101])("avisa quando o total da base é %s", async (total) => {
    mocks.request.mockImplementation(async (path: string) =>
      path.includes("responsaveis") ? [] : { items: [{ id: "p", subject_id: "s" }], total },
    );
    const { client, wrapper } = clientWrapper();
    render(<ProcessesListPage />, { wrapper });
    expect(await screen.findByText("Catálogo de assuntos parcial")).toBeInTheDocument();
    client.clear();
  });
});
