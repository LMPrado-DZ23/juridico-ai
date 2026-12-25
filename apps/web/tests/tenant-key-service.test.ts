import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => {
  class ClientError extends Error {
    constructor(
      readonly kind: string,
      readonly status?: number,
    ) {
      super("erro sintético");
    }
  }
  return { supported: true, request: vi.fn(), ClientError };
});
vi.mock("@/services/api-client", () => ({
  get SENSITIVE_REQUESTS_SUPPORTED() {
    return client.supported;
  },
  apiRequest: client.request,
  ApiClientError: client.ClientError,
}));
import { tenantKeyService } from "../src/modules/ai/tenant-key/service";

beforeEach(() => {
  client.supported = true;
  client.request.mockReset();
});

describe("transporte de chaves próprias", () => {
  it("não inicia transporte de mutação com sinal já abortado", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      tenantKeyService.mutate(
        "usuario-sintetico",
        { acao: "apagar", provedor: "openai", desafio_id: "desafio", codigo_mfa: "123456" },
        controller.signal,
      ),
    ).rejects.toMatchObject({ kind: "falha" });
    expect(client.request).not.toHaveBeenCalled();
  });
  it("usa o cliente único com identidade esperada e marcação sensível", async () => {
    client.request.mockResolvedValue({ status: "CONCLUIDO" });
    await tenantKeyService.mutate("usuario-sintetico", {
      acao: "cadastrar",
      provedor: "openai",
      desafio_id: "desafio-sintetico",
      codigo_mfa: "123456",
      chave: "segredo-sintetico",
      aceite_lgpd: {
        tipo_conta: "Conta aprovada G3",
        sem_treinamento: true,
        retencao: true,
        contrato: true,
        transferencia: true,
      },
    });
    const call = client.request.mock.calls[0];
    if (!call) throw new Error("Requisição esperada não ocorreu.");
    expect(call[0]).toBe("/api/v1/configuracoes/ia/chaves/operacoes");
    expect(call[1]).toMatchObject({
      sensitive: true,
      expectedUserId: "usuario-sintetico",
      method: "POST",
    });
    expect(call[1].body).not.toHaveProperty("company_id");
  });
  it("não envia nada sem suporte sensível integrado", async () => {
    client.supported = false;
    await expect(tenantKeyService.overview("usuario-sintetico")).rejects.toMatchObject({
      kind: "bloqueado",
    });
    expect(client.request).not.toHaveBeenCalled();
  });
  it.each([
    { status: 401, kind: "sessao" },
    { status: 403, kind: "proibido" },
    { status: 409, kind: "falha" },
    { status: 410, kind: "falha" },
    { status: 422, kind: "falha" },
  ])("filtra erros HTTP $status", async ({ status, kind }) => {
    client.request.mockRejectedValue(
      Object.assign(new client.ClientError("validation", status), {
        message: "segredo-sintetico",
        cause: { chave: "segredo-sintetico" },
      }),
    );
    const error = await tenantKeyService.overview("usuario-sintetico").catch((e: unknown) => e);
    expect(error).toMatchObject({ kind });
    expect(String(error)).not.toContain("segredo-sintetico");
    expect(error).not.toHaveProperty("cause");
  });
  it("permite desafio de exclusão histórica sem permitir escrita histórica", async () => {
    client.request.mockResolvedValue({ desafio_id: "desafio" });
    await tenantKeyService.challenge("usuario-sintetico", "apagar", "legado");
    expect(() => tenantKeyService.challenge("usuario-sintetico", "trocar", "legado")).toThrow();
    expect(client.request).toHaveBeenCalledTimes(1);
  });
});

it("mantém o serviço bloqueado fora do ambiente de teste", async () => {
  vi.resetModules();
  vi.stubEnv("MODE", "production");
  try {
    const service = await import("../src/modules/ai/tenant-key/service");
    expect(service).not.toHaveProperty("createTenantKeyService");
    await expect(service.tenantKeyService.overview("usuario-sintetico")).rejects.toMatchObject({
      kind: "bloqueado",
    });
    expect(client.request).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
