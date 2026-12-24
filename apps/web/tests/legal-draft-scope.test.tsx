import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useLegalDrafts, useLegalTemplates } from "@/modules/legal-documents/hooks/useLegalDrafts";

const mocks = vi.hoisted(() => ({
  auth: {
    user: null as { id: string } | null,
    profile: null as { company_id: string } | null,
    loading: false,
  },
  request: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => mocks.auth }));
vi.mock("@/services/api-client", () => ({ apiRequest: mocks.request }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("escopo de minutas", () => {
  it("aguarda identidade e separa cache ao trocar de empresa", async () => {
    mocks.request.mockReset().mockResolvedValue([]);
    mocks.auth.user = null;
    mocks.auth.profile = null;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result, rerender, unmount } = renderHook(
      () => [useLegalDrafts(), useLegalTemplates()],
      { wrapper },
    );
    expect(mocks.request).not.toHaveBeenCalled();
    mocks.auth.user = { id: "usuario-sintetico" };
    mocks.auth.profile = { company_id: "empresa-a" };
    rerender();
    await waitFor(() => expect(result.current.every((query) => query.isSuccess)).toBe(true));
    mocks.auth.profile = { company_id: "empresa-b" };
    rerender();
    await waitFor(() => expect(mocks.request).toHaveBeenCalledTimes(4));
    expect(client.getQueryState(["legal-drafts", "usuario-sintetico", "empresa-a"])).toBeDefined();
    expect(client.getQueryState(["legal-drafts", "usuario-sintetico", "empresa-b"])).toBeDefined();
    unmount();
    client.clear();
  });
});
