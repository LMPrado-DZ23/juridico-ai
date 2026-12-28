import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import {
  createProcessService,
  processService,
  ProcessMutationUncertainError,
} from "../src/modules/legal-process/services/process-service";
import { ApiClientError } from "@/services/api-client";

const scope = { userId: "user-a", companyId: "company-a" };
const other = { userId: "user-b", companyId: "company-b" };
const id = "550e8400-e29b-41d4-a716-446655440000";
beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
});
function mutationKeys() {
  return Object.keys(sessionStorage).filter((key) => key.startsWith("dz23-process-scope-v3:"));
}
function result(operacao_id: string, estado = "CONCLUIDO", identity = scope) {
  return { operacao_id, usuario_id: identity.userId, empresa_id: identity.companyId, estado };
}

describe("recuperação de processos", () => {
  it("mantém o contrato fechado sem rede", async () => {
    const request = vi.fn();
    const service = createProcessService({ request });
    await expect(service.archiveProcess("case", scope)).rejects.toMatchObject({
      kind: "unavailable",
    });
    await expect(processService.reconcile(scope)).rejects.toMatchObject({ kind: "unavailable" });
    expect(request).not.toHaveBeenCalled();
  });

  it("interrompe a tentativa que recupera conclusão e exige nova intenção explícita", async () => {
    let key = "";
    const request = vi.fn().mockImplementation(async (_path, options) => {
      if (options.method === "GET") return result(key);
      key = options.headers["Idempotency-Key"];
      throw new ApiClientError("timeout", "timeout");
    });
    const service = createProcessService({ contractApproved: true, request });
    await expect(service.archiveProcess("case", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    const first = key;
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(sessionStorage)).not.toContain(scope.userId);
    expect(JSON.stringify(sessionStorage)).not.toContain(scope.companyId);
    request.mockImplementationOnce(async () => result(first));
    await expect(service.archiveProcess("next", scope)).rejects.toMatchObject({
      message: expect.stringContaining("Reconheça os recibos"),
    });
    expect(request).toHaveBeenCalledTimes(2);
    expect(request.mock.calls[1]?.[1].method).toBe("GET");
    await expect(service.reconcile(scope)).resolves.toEqual([
      { operacao_id: first, estado: "CONCLUIDO" },
    ]);
    await expect(service.archiveProcess("next", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    await expect(service.archiveProcess("next", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    await expect(service.acknowledge(other, first)).rejects.toMatchObject({ kind: "unavailable" });
    await expect(service.archiveProcess("next", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    expect(request).toHaveBeenCalledTimes(2);
    await expect(service.acknowledge(scope, first)).resolves.toBeUndefined();
    await expect(service.reconcile(scope)).resolves.toEqual([]);
    request.mockResolvedValueOnce(undefined);
    await expect(service.archiveProcess("next", scope)).resolves.toBeUndefined();
    const headers = request.mock.calls[2]?.[1].headers;
    expect(headers["Idempotency-Key"]).not.toBe(first);
    expect(request.mock.calls[1]?.[0]).toBe("/api/v1/casos/operacoes/" + first);
    expect(request.mock.calls[1]?.[1]).toMatchObject({
      sensitive: true,
      expectedUserId: scope.userId,
      headers: { "X-Expected-Company-Id": scope.companyId },
    });
  });

  it("isola pendências por contexto inclusive após remontagem", async () => {
    let key = "";
    const request = vi.fn().mockImplementation(async (_path, options) => {
      if (options.expectedUserId === other.userId) return undefined;
      if (options.method === "GET") return result(key, "PENDENTE");
      key = options.headers["Idempotency-Key"];
      throw new ApiClientError("offline", "offline");
    });
    const service = createProcessService({ contractApproved: true, request });
    await expect(service.archiveProcess("case", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    const remounted = createProcessService({ contractApproved: true, request });
    await expect(remounted.reconcile(other)).resolves.toEqual([]);
    await expect(remounted.archiveProcess("other", other)).resolves.toBeUndefined();
    await expect(remounted.reconcile(scope)).resolves.toEqual([
      { operacao_id: key, estado: "PENDENTE" },
    ]);
    expect(mutationKeys()).toHaveLength(2);
    await expect(remounted.archiveProcess("case", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
  });

  it("não libera chave por resposta inválida, acesso negado ou falha de rede", async () => {
    const request = vi.fn().mockRejectedValueOnce(new ApiClientError("timeout", "timeout"));
    const service = createProcessService({ contractApproved: true, request });
    await expect(service.archiveProcess("case", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    const key = request.mock.calls[0]?.[1].headers["Idempotency-Key"];
    request.mockResolvedValueOnce(result(key, "REJEITADO", other));
    await expect(service.reconcile(scope)).rejects.toMatchObject({ kind: "invalid_response" });
    request.mockRejectedValueOnce(new ApiClientError("not_found", "ausente", 404));
    await expect(service.reconcile(scope)).rejects.toMatchObject({ kind: "not_found" });
    request.mockResolvedValueOnce(result(key, "REJEITADO"));
    await expect(service.reconcile(scope)).resolves.toEqual([
      { operacao_id: key, estado: "REJEITADO" },
    ]);
  });

  it("serializa mutações e conserva cancelamento tardio", async () => {
    let finish!: () => void;
    const request = vi.fn().mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const service = createProcessService({ contractApproved: true, request });
    const controller = new AbortController();
    const first = service.archiveProcess("case", { ...scope, signal: controller.signal });
    const rejected = expect(first).rejects.toBeInstanceOf(ProcessMutationUncertainError);
    await vi.waitFor(() => expect(request).toHaveBeenCalledOnce());
    await expect(service.archiveProcess("case", scope)).rejects.toBeInstanceOf(
      ProcessMutationUncertainError,
    );
    await expect(service.reconcile(scope)).rejects.toBeInstanceOf(ProcessMutationUncertainError);
    controller.abort();
    finish();
    await rejected;
    expect(mutationKeys()).toHaveLength(1);
    expect(request).toHaveBeenCalledOnce();
  });

  it("falha pré-envio comprovada não cria operação", async () => {
    const request = vi.fn();
    const service = createProcessService({ contractApproved: true, request });
    const controller = new AbortController();
    controller.abort();
    await expect(
      service.archiveProcess("case", { ...scope, signal: controller.signal }),
    ).rejects.toMatchObject({ kind: "aborted" });
    expect(request).not.toHaveBeenCalled();
    expect(mutationKeys()).toHaveLength(0);
  });

  it("preserva marcador legado até confirmação autenticada e completa", async () => {
    const legacy = "dz23-process-mutation:" + JSON.stringify([scope.userId, scope.companyId]);
    sessionStorage.setItem(legacy, "pending");
    const request = vi.fn().mockRejectedValueOnce(new ApiClientError("not_found", "ausente", 404));
    const service = createProcessService({ contractApproved: true, request });
    await expect(service.reconcile(other)).resolves.toEqual([]);
    expect(request).not.toHaveBeenCalled();
    await expect(service.reconcile(scope)).rejects.toMatchObject({ kind: "not_found" });
    expect(sessionStorage.getItem(legacy)).toBe("pending");
    request.mockResolvedValueOnce({
      usuario_id: scope.userId,
      empresa_id: scope.companyId,
      estado: "PENDENTE",
      verificacao_completa: true,
    });
    await expect(service.reconcile(scope)).resolves.toEqual([
      { operacao_id: "legado", estado: "PENDENTE" },
    ]);
    expect(sessionStorage.getItem(legacy)).toBe("pending");
    request.mockResolvedValueOnce({
      usuario_id: scope.userId,
      empresa_id: scope.companyId,
      estado: "CONCLUIDO",
      verificacao_completa: true,
    });
    await expect(service.reconcile(scope)).resolves.toEqual([
      { operacao_id: "legado", estado: "CONCLUIDO" },
    ]);
    expect(sessionStorage.getItem(legacy)).toBeNull();
  });

  it("migra IDs v2 apenas com descoberta autenticada completa", async () => {
    sessionStorage.setItem("dz23-process-pending-v2", JSON.stringify([id]));
    const request = vi.fn().mockResolvedValueOnce({
      usuario_id: scope.userId,
      empresa_id: scope.companyId,
      verificacao_completa: false,
      operacoes: [],
    });
    const service = createProcessService({ contractApproved: true, request });
    await expect(service.reconcile(scope)).rejects.toBeDefined();
    expect(sessionStorage.getItem("dz23-process-pending-v2")).toBe(JSON.stringify([id]));
    request
      .mockResolvedValueOnce({
        usuario_id: scope.userId,
        empresa_id: scope.companyId,
        verificacao_completa: true,
        operacoes: [result(id, "PENDENTE")],
      })
      .mockResolvedValueOnce(result(id, "PENDENTE"));
    await expect(service.reconcile(scope)).resolves.toEqual([
      { operacao_id: id, estado: "PENDENTE" },
    ]);
    expect(sessionStorage.getItem("dz23-process-pending-v2")).toBe("[]");
    expect(mutationKeys()).toHaveLength(1);
  });
});
