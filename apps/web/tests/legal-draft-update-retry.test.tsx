import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useUpdateLegalDraft } from "@/modules/legal-documents/hooks/useLegalDrafts";

const { request } = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/services/api-client", () => ({ apiRequest: request }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("recuperação de edição de minuta", () => {
  it("repete a operação incerta com a mesma chave e bloqueia conteúdo diferente", async () => {
    request
      .mockReset()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ id: "a" });
    const { result } = renderHook(() => useUpdateLegalDraft("a"));
    await act(async () => {
      await expect(result.current.save("Texto")).rejects.toThrow("timeout");
      await expect(result.current.save("Outro")).rejects.toThrow("operação anterior");
      await result.current.retryPending();
    });
    expect(request).toHaveBeenCalledTimes(2);
    expect(request.mock.calls[1]).toEqual(request.mock.calls[0]);
  });

  it("permite nova operação após abandono explícito", async () => {
    request
      .mockReset()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ id: "a" });
    const { result } = renderHook(() => useUpdateLegalDraft("a"));
    await act(async () => {
      await expect(result.current.save("Texto")).rejects.toThrow();
      expect(result.current.abandonPending()).toBe(true);
      await result.current.save("Outro");
    });
    expect(request.mock.calls[1]?.[1]?.headers["Idempotency-Key"]).not.toBe(
      request.mock.calls[0]?.[1]?.headers["Idempotency-Key"],
    );
  });
});
