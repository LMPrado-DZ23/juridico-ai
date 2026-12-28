import { beforeEach, expect, it, vi } from "vitest";
import type { Session } from "@supabase/supabase-js";
const mocks = vi.hoisted(() => ({ list: vi.fn(), supported: vi.fn() }));
vi.mock("@/services/auth/passkeys", () => ({
  passkeysEnabled: true,
  supportsPasskeys: mocks.supported,
  listPasskeys: mocks.list,
}));
import { shouldOfferPasskeyOnboarding } from "@/services/auth/passkey-onboarding";
const session = (confirmed: boolean) =>
  ({
    user: { email_confirmed_at: confirmed ? "2026-01-01T00:00:00Z" : undefined },
  }) as unknown as Session;
beforeEach(() => {
  vi.resetAllMocks();
  mocks.supported.mockReturnValue(true);
});
it("oferece onboarding apenas após confirmação e sem passkey cadastrada", async () => {
  mocks.list.mockResolvedValue([]);
  expect(await shouldOfferPasskeyOnboarding(session(false))).toBe(false);
  expect(mocks.list).not.toHaveBeenCalled();
  expect(await shouldOfferPasskeyOnboarding(session(true))).toBe(true);
  mocks.list.mockResolvedValue([{ id: "existente" }]);
  expect(await shouldOfferPasskeyOnboarding(session(true))).toBe(false);
});
it("preserva o acesso quando a consulta de passkeys falha", async () => {
  mocks.list.mockRejectedValue(new Error("indisponível"));
  expect(await shouldOfferPasskeyOnboarding(session(true))).toBe(false);
});
