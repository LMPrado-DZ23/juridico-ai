import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession } },
  legacySessionSignal: () => new AbortController().signal,
}));
import { authService } from "@/services/auth/auth-service";
import { revalidateApiProfile } from "@/services/history-session-cache";

const profile = {
  id: "user-a",
  company_id: "company-a",
  role_id: "role-a",
  role: { name: "advogado" },
  permissions: ["casos:read"],
};
function response(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
function configure() {
  vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
  getSession.mockResolvedValue({
    data: { session: { user: { id: "user-a" }, access_token: "synthetic-token" } },
    error: null,
  });
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  getSession.mockReset();
});
describe("contrato HTTP de perfil W2", () => {
  it.each([
    [401, "invalid"],
    [403, "unavailable"],
  ] as const)("bloqueia o acesso com HTTP %s sem confundir a sessão", async (status, reason) => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(status, {})));
    const client = new QueryClient();
    client.setQueryData(["profile", "user-a"], profile);
    await expect(revalidateApiProfile(client, "user-a")).rejects.toMatchObject({ reason });
    client.clear();
  });
  it("valida perfil e vincula a requisição à identidade", async () => {
    configure();
    const fetcher = vi.fn().mockResolvedValue(response(200, profile));
    vi.stubGlobal("fetch", fetcher);
    await expect(authService.getProfile("user-a")).resolves.toEqual(profile);
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/usuarios/me"),
      expect.objectContaining({ credentials: "omit" }),
    );
  });
  it.each([404, 503])("mantém sessão bloqueada por indisponibilidade %s", async (status) => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(status, {})));
    const client = new QueryClient();
    await expect(revalidateApiProfile(client, "user-a")).rejects.toMatchObject({
      reason: "unavailable",
    });
    client.clear();
  });
  it("recusa perfil de outra identidade", async () => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(200, { ...profile, id: "user-b" })));
    await expect(authService.getProfile("user-a")).rejects.toMatchObject({ kind: "unauthorized" });
  });
  it("não envia token de outra identidade", async () => {
    configure();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await expect(authService.getProfile("user-b")).rejects.toMatchObject({ kind: "unauthorized" });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("recusa contrato incompleto", async () => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(200, { id: "user-a" })));
    await expect(authService.getProfile("user-a")).rejects.toMatchObject({
      kind: "invalid_response",
    });
  });
});
