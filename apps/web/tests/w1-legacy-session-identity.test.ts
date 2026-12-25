import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), clear: vi.fn() }));
let controller = new AbortController();
vi.mock("@/services/auth/legacy-token", () => ({ getLegacyTokenUser: mocks.getUser }));
vi.mock("@/integrations/supabase/client", () => ({
  legacySessionSignal: () => controller.signal,
  clearLegacyAuthMemory: mocks.clear,
  supabase: { auth: { getUser: mocks.getUser } },
}));

import {
  verifyLegacySession,
  LegacySessionUnavailableError,
} from "../src/services/auth/legacy-session";
beforeEach(() => {
  controller = new AbortController();
});

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("identidade da sessão legada", () => {
  it("aceita somente a identidade confirmada e ainda atual", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "a" } }, error: null });
    expect(await verifyLegacySession("a", () => true, "token-a")).toBe(true);
    expect(mocks.getUser).toHaveBeenCalledWith("token-a");
    expect(await verifyLegacySession("a", () => false, "token-a")).toBe(false);
    expect(mocks.clear).not.toHaveBeenCalled();
  });

  it("descarta a resposta do token após logout durante a verificação", async () => {
    let finish!: (value: unknown) => void;
    mocks.getUser.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const pending = verifyLegacySession("a", () => true, "token-a");
    controller.abort();
    controller = new AbortController();
    finish({ data: { user: { id: "a" } }, error: null });
    expect(await pending).toBe(false);
    expect(mocks.clear).not.toHaveBeenCalled();
  });

  it("recusa divergência de identidade sem limpar o cliente principal", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "b" } }, error: null });
    expect(await verifyLegacySession("a", () => false, "token-a")).toBe(false);
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(await verifyLegacySession("a", () => true, "token-a")).toBe(false);
    expect(mocks.clear).not.toHaveBeenCalled();
  });

  it("falha fechado em erro e timeout", async () => {
    vi.useFakeTimers();
    mocks.getUser.mockReturnValue(new Promise(() => {}));
    const result = verifyLegacySession("a", () => true, "token-a");
    const rejected = expect(result).rejects.toBeInstanceOf(LegacySessionUnavailableError);
    await vi.advanceTimersByTimeAsync(8000);
    await rejected;
    expect(mocks.clear).not.toHaveBeenCalled();
    mocks.getUser.mockRejectedValue(new Error("offline"));
    await expect(verifyLegacySession("a", () => true, "token-a")).rejects.toBeInstanceOf(
      LegacySessionUnavailableError,
    );
    expect(mocks.clear).not.toHaveBeenCalled();
  });
});
