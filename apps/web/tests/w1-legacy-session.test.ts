import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  verifyLegacySession,
  LEGACY_SESSION_INVALIDATED,
  LegacySessionUnavailableError,
} from "../src/services/auth/legacy-session";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), clear: vi.fn() }));
const stableSignal = new AbortController().signal;
vi.mock("@/services/auth/legacy-token", () => ({ getLegacyTokenUser: mocks.getUser }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getUser: mocks.getUser } },
  legacySessionSignal: () => stableSignal,
  clearLegacyAuthMemory: mocks.clear,
}));

beforeEach(() => vi.clearAllMocks());

describe("Verificação de sessão legada", () => {
  it("preserva a sessão nova quando a verificação anterior falha", async () => {
    let generation = 1;
    let reject!: (error: Error) => void;
    mocks.getUser.mockReturnValueOnce(
      new Promise((_, fail) => {
        reject = fail;
      }),
    );
    const invalidated = vi.fn();
    window.addEventListener(LEGACY_SESSION_INVALIDATED, invalidated);
    try {
      const pending = verifyLegacySession("user-a", () => generation === 1, "token-a");
      generation = 2;
      reject(new Error("offline"));
      expect(await pending).toBe(false);
      expect(mocks.clear).not.toHaveBeenCalled();
      expect(invalidated).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener(LEGACY_SESSION_INVALIDATED, invalidated);
    }
  });

  it("preserva a sessão local quando a rede falha", async () => {
    mocks.getUser.mockRejectedValueOnce(new Error("offline"));
    await expect(verifyLegacySession("user-a", () => true, "token-a")).rejects.toBeInstanceOf(
      LegacySessionUnavailableError,
    );
    expect(mocks.clear).not.toHaveBeenCalled();
  });

  it.each([401, 403])("recusa a sessão sem limpar o cliente principal (%i)", async (status) => {
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status, code: "bad_jwt" },
    });
    expect(await verifyLegacySession("user-a", () => true, "token-a")).toBe(false);
    expect(mocks.clear).not.toHaveBeenCalled();
  });
  it.each([401, 403])(
    "trata resposta sem código do provedor como indisponibilidade (%i)",
    async (status) => {
      mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: { status } });
      await expect(verifyLegacySession("user-a", () => true, "token-a")).rejects.toBeInstanceOf(
        LegacySessionUnavailableError,
      );
      expect(mocks.clear).not.toHaveBeenCalled();
    },
  );
  it.each(["bad_jwt", "user_not_found"])("recusa erro 400 %s", async (code) => {
    mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: { status: 400, code } });
    expect(await verifyLegacySession("user-a", () => true, "token-a")).toBe(false);
    expect(mocks.clear).not.toHaveBeenCalled();
  });
  it("não invalida por 400 desconhecido", async () => {
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 400, code: "other" },
    });
    await expect(verifyLegacySession("user-a", () => true, "token-a")).rejects.toBeInstanceOf(
      LegacySessionUnavailableError,
    );
    expect(mocks.clear).not.toHaveBeenCalled();
  });
});
