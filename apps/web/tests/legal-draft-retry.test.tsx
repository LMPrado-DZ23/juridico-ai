import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/services/api-client", () => ({ apiRequest: apiRequestMock }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { useCreateLegalDraft } from "@/modules/legal-documents/hooks/useLegalDrafts";

describe("recuperação de criação de minuta", () => {
  it("retém a operação após timeout e reutiliza a chave na tentativa explícita", async () => {
    apiRequestMock.mockRejectedValueOnce(new Error("timeout sintético")).mockResolvedValueOnce({});
    const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result, unmount } = renderHook(() => useCreateLegalDraft(), { wrapper });
    act(() => {
      expect(result.current.submitDraft({ title: "Minuta sintética", category: "contrato" })).toBe(
        true,
      );
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
    act(() => {
      expect(result.current.submitDraft({ title: "Outra", category: "contrato" })).toBe(false);
      expect(result.current.retryPending()).toBe(true);
      expect(result.current.retryPending()).toBe(false);
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(apiRequestMock).toHaveBeenCalledTimes(2);
    expect(apiRequestMock.mock.calls[1]).toEqual(apiRequestMock.mock.calls[0]);
    unmount();
    client.clear();
  });
});
