// @vitest-environment jsdom
import { expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ getUser: vi.fn(), clear: vi.fn() }));
const stableSignal = new AbortController().signal;
vi.mock("@/services/auth/legacy-token", () => ({ getLegacyTokenUser: state.getUser }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getUser: state.getUser } },
  legacySessionSignal: () => stableSignal,
  clearLegacyAuthMemory: state.clear,
}));

it("verificação concluída após desmontagem não invalida uma sessão posterior", async () => {
  let finish!: (result: unknown) => void;
  state.getUser.mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  let mounted = true;
  const { verifyLegacySession } = await import("@/services/auth/legacy-session");
  const pending = verifyLegacySession("antigo", () => mounted, "token-a");
  mounted = false;
  finish({ data: { user: null }, error: new Error("sessão antiga") });
  expect(await pending).toBe(false);
  expect(state.clear).not.toHaveBeenCalled();
});
