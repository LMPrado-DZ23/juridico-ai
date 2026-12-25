import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession } },
}));
import { KeyServiceError, tenantKeyService } from "../src/modules/ai/tenant-key/service";

beforeEach(() => {
  getSession.mockResolvedValue({
    data: { session: { access_token: "sessao-sintetica" } },
    error: null,
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("transporte de chaves próprias", () => {
  it("envia segredo apenas na operação e não envia empresa", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ status: "CONCLUIDO" }));
    vi.stubGlobal("fetch", fetchMock);
    await tenantKeyService.mutate({
      acao: "cadastrar",
      provedor: "openai",
      desafio_id: "desafio-sintetico",
      codigo_mfa: "123456",
      chave: "segredo-sintetico",
      aceite_lgpd: true,
    });
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("Requisição esperada não ocorreu.");
    const [url, options] = call;
    expect(url).toBe("/api/v1/configuracoes/ia/chaves/operacoes");
    expect(JSON.parse(options.body)).not.toHaveProperty("company_id");
    expect(options.cache).toBe("no-store");
    expect(options.redirect).toBe("error");
  });
  it("rejeita retorno com segredo e não expõe erro do provedor", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          status: "CONCLUIDO",
          chave: "segredo-sintetico",
        }),
      ),
    );
    await expect(
      tenantKeyService.mutate({
        acao: "apagar",
        provedor: "openai",
        desafio_id: "desafio-sintetico",
        codigo_mfa: "123456",
      }),
    ).rejects.toMatchObject({ kind: "bloqueado" });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            detail: "segredo-sintetico",
          },
          { status: 422 },
        ),
      ),
    );
    const error = await tenantKeyService.overview().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(KeyServiceError);
    expect(String(error)).not.toContain("segredo-sintetico");
  });
  it("não consulta a rota sem sessão", async () => {
    getSession.mockResolvedValue({ data: { session: null }, error: null });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(tenantKeyService.overview()).rejects.toMatchObject({ kind: "proibido" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
