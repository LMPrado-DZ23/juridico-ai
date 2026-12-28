import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const auth = vi.hoisted(() => ({
  controller: new AbortController(),
  getSession: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: auth.getSession } },
  legacySessionSignal: () => auth.controller.signal,
}));
import { apiRequest } from "@/services/api-client";

beforeEach(() => {
  auth.controller = new AbortController();
  auth.getSession.mockResolvedValue({
    data: { session: { user: { id: "user-a" }, access_token: "synthetic" } },
    error: null,
  });
  vi.stubEnv("VITE_SUPABASE_URL", "https://auth.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("cancelamento de resposta sensível", () => {
  it.each(["sessão", "chamador"] as const)(
    "descarta leitura tardia após cancelar %s",
    async (source) => {
      const caller = new AbortController();
      let finish!: (value: unknown) => void;
      const json = vi.fn().mockReturnValue(
        new Promise((resolve) => {
          finish = resolve;
        }),
      );
      const validate = vi.fn((value: { ok: boolean }) => value);
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          headers: new Headers({ "Content-Type": "application/json" }),
          json,
        }),
      );
      const pending = apiRequest("/api/v1/teste", {
        sensitive: true,
        expectedUserId: "user-a",
        signal: caller.signal,
        schema: z.object({ ok: z.boolean() }).transform(validate),
      });
      const rejected = expect(pending).rejects.toMatchObject({ kind: "aborted" });
      await vi.waitFor(() => expect(json).toHaveBeenCalledOnce());
      if (source === "sessão") auth.controller.abort();
      else caller.abort();
      finish({ ok: true });
      await rejected;
      expect(validate).not.toHaveBeenCalled();
    },
  );

  it("verifica cancelamento após validação do esquema", async () => {
    const caller = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), {
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    const schema = z.object({ ok: z.boolean() }).transform((value) => {
      caller.abort();
      return value;
    });
    await expect(
      apiRequest("/api/v1/teste", {
        sensitive: true,
        expectedUserId: "user-a",
        signal: caller.signal,
        schema,
      }),
    ).rejects.toMatchObject({ kind: "aborted" });
  });

  it("preserva resposta válida quando os sinais permanecem ativos", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), {
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    await expect(
      apiRequest("/api/v1/teste", {
        sensitive: true,
        expectedUserId: "user-a",
        schema: z.object({ ok: z.boolean() }),
      }),
    ).resolves.toEqual({ ok: true });
  });
});
