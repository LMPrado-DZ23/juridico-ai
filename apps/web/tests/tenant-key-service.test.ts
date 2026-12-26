import { beforeEach, describe, expect, it, vi } from "vitest";
const client = vi.hoisted(() => {
  class ClientError extends Error {
    constructor(
      readonly kind: string,
      readonly status?: number,
    ) {
      super("erro");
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
vi.mock("../src/modules/ai/tenant-key/config", () => ({ KEY_BACKEND_HOMOLOGADO: true }));
import { tenantKeyService } from "../src/modules/ai/tenant-key/service";
import {
  KeyOperationSubmitSchema,
  KeyOperationCurrentSchema,
  KeyOperationResultSchema,
} from "../../../packages/contracts/src/tenant-key";

const id = "123e4567-e89b-42d3-a456-426614174000";
const scope = { usuario_id: "user-a", empresa_id: "company-a" };
const result = { ...scope, operacao_id: id, status: "CONCLUIDO" };
const input = {
  acao: "apagar" as const,
  provedor: "openai",
  desafio_id: "challenge",
  codigo_mfa: "123456",
};
beforeEach(() => {
  client.supported = true;
  client.request.mockReset();
});

describe("protocolo de operações de chaves", () => {
  it("vincula a reserva ao desafio e ao alvo sem transmitir chave ou código MFA", async () => {
    client.request.mockResolvedValue(result);
    const binding = { acao: input.acao, provedor: input.provedor, desafio_id: input.desafio_id };
    await expect(tenantKeyService.reserve("user-a", "company-a", id, binding)).resolves.toEqual(
      result,
    );
    expect(client.request).toHaveBeenCalledWith(
      "/api/v1/configuracoes/ia/chaves/operacoes/reservar",
      expect.objectContaining({ body: { operacao_id: id, ...binding }, sensitive: true }),
    );
    client.request.mockClear();
    await expect(
      tenantKeyService.reserve("user-a", "company-a", id, {
        acao: "cadastrar",
        provedor: "legado",
        desafio_id: "challenge",
      }),
    ).rejects.toMatchObject({ kind: "falha" });
    expect(client.request).not.toHaveBeenCalled();
  });
  it("envia ID idempotente e contexto esperado pelo transporte sensível", async () => {
    client.request.mockResolvedValue(result);
    await expect(tenantKeyService.mutate("user-a", "company-a", id, input)).resolves.toEqual(
      result,
    );
    expect(client.request).toHaveBeenCalledWith(
      "/api/v1/configuracoes/ia/chaves/operacoes",
      expect.objectContaining({
        method: "POST",
        sensitive: true,
        expectedUserId: "user-a",
        headers: { "X-Expected-Company-Id": "company-a" },
        body: { operacao_id: id, operacao: input },
      }),
    );
  });
  it("consulta resultado sem reenviar segredo ou MFA", async () => {
    client.request.mockResolvedValue(result);
    await tenantKeyService.result("user-a", "company-a", id);
    expect(client.request).toHaveBeenCalledWith(
      expect.stringContaining("/operacoes/resultado"),
      expect.objectContaining({
        body: { operacao_id: id },
        expectedUserId: "user-a",
        sensitive: true,
      }),
    );
  });
  it.each([
    { usuario_id: "user-b" },
    { empresa_id: "company-b" },
    { operacao_id: "123e4567-e89b-42d3-a456-426614174001" },
  ])("rejeita resultado de outro escopo ou ID", async (foreign) => {
    client.request.mockResolvedValue({ ...result, ...foreign });
    await expect(tenantKeyService.result("user-a", "company-a", id)).rejects.toMatchObject({
      kind: "sessao",
    });
    await expect(tenantKeyService.mutate("user-a", "company-a", id, input)).rejects.toMatchObject({
      kind: "sessao",
    });
  });
  it("nega descoberta de outra empresa", async () => {
    client.request.mockResolvedValue({
      ...scope,
      empresa_id: "company-b",
      bloqueada: false,
      operacao: null,
    });
    await expect(tenantKeyService.current("user-a", "company-a")).rejects.toMatchObject({
      kind: "sessao",
    });
  });
  it("rejeita ID inválido, contexto vazio e sinal cancelado antes de enviar", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      tenantKeyService.mutate("user-a", "company-a", "bad", input),
    ).rejects.toMatchObject({ kind: "falha" });
    await expect(tenantKeyService.current("user-a", "")).rejects.toMatchObject({
      kind: "bloqueado",
    });
    await expect(
      tenantKeyService.mutate("user-a", "company-a", id, input, controller.signal),
    ).rejects.toMatchObject({ kind: "falha" });
    expect(client.request).not.toHaveBeenCalled();
  });
  it("bloqueia transporte sem suporte sensível", async () => {
    client.supported = false;
    await expect(tenantKeyService.current("user-a", "company-a")).rejects.toMatchObject({
      kind: "bloqueado",
    });
    expect(client.request).not.toHaveBeenCalled();
  });
  it("rejeita contratos com segredo no resultado ou ID ausente", () => {
    expect(KeyOperationResultSchema.safeParse({ ...result, chave: "segredo" }).success).toBe(false);
    expect(KeyOperationSubmitSchema.safeParse({ operacao: input }).success).toBe(false);
  });
  it("aceita bloqueio de outro administrador sem expor identidade ou ID", async () => {
    const current = { ...scope, bloqueada: true, operacao: null };
    expect(KeyOperationCurrentSchema.safeParse(current).success).toBe(true);
    client.request.mockResolvedValue(current);
    await expect(tenantKeyService.current("user-a", "company-a")).resolves.toEqual(current);
  });
  it("rejeita operação de outro administrador ou empresa no contrato atual", () => {
    for (const foreign of [{ usuario_id: "user-b" }, { empresa_id: "company-b" }]) {
      expect(
        KeyOperationCurrentSchema.safeParse({
          ...scope,
          bloqueada: true,
          operacao: { ...result, status: "PENDENTE", ...foreign },
        }).success,
      ).toBe(false);
    }
    expect(
      KeyOperationCurrentSchema.safeParse({
        ...scope,
        bloqueada: false,
        operacao: { ...result, status: "PENDENTE" },
      }).success,
    ).toBe(false);
  });
  it("valida escopo do resumo antes de expor chaves", async () => {
    const resumo = {
      versao_contrato: 1,
      provedores_permitidos: [],
      tipos_conta_permitidos: {},
      chaves: [],
    };
    client.request.mockResolvedValue({ ...scope, resumo });
    await expect(tenantKeyService.overview("user-a", undefined, "company-a")).resolves.toEqual(
      resumo,
    );
    expect(client.request).toHaveBeenCalledWith(
      "/api/v1/configuracoes/ia/chaves",
      expect.objectContaining({
        expectedUserId: "user-a",
        headers: { "X-Expected-Company-Id": "company-a" },
      }),
    );
    for (const foreign of [{ usuario_id: "user-b" }, { empresa_id: "company-b" }]) {
      client.request.mockResolvedValue({ ...scope, resumo, ...foreign });
      await expect(
        tenantKeyService.overview("user-a", undefined, "company-a"),
      ).rejects.toMatchObject({ kind: "sessao" });
    }
  });
  it("bloqueia resumo sem empresa esperada", async () => {
    await expect(tenantKeyService.overview("user-a")).rejects.toMatchObject({ kind: "bloqueado" });
    expect(client.request).not.toHaveBeenCalled();
  });
  it("valida o vínculo completo do desafio MFA", async () => {
    const challenge = {
      desafio_id: "challenge",
      ...scope,
      acao: "apagar",
      provedor: "openai",
    };
    client.request.mockResolvedValue(challenge);
    await expect(
      tenantKeyService.challenge("user-a", "apagar", "openai", undefined, "company-a"),
    ).resolves.toEqual(challenge);
    for (const foreign of [
      { usuario_id: "user-b" },
      { empresa_id: "company-b" },
      { acao: "trocar" },
      { provedor: "google" },
    ]) {
      client.request.mockResolvedValue({ ...challenge, ...foreign });
      await expect(
        tenantKeyService.challenge("user-a", "apagar", "openai", undefined, "company-a"),
      ).rejects.toMatchObject({ kind: "sessao" });
    }
  });
  it("recusa desafio sem empresa ou ação e provedor válidos", async () => {
    await expect(tenantKeyService.challenge("user-a", "apagar", "openai")).rejects.toMatchObject({
      kind: "bloqueado",
    });
    await expect(
      tenantKeyService.challenge("user-a", "trocar", "historico", undefined, "company-a"),
    ).rejects.toMatchObject({ kind: "falha" });
    expect(client.request).not.toHaveBeenCalled();
  });
});
