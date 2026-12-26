import { describe, expect, it, vi } from "vitest";
import {
  createProcessService,
  processService,
  PROCESS_LOOKUP_CONTRACT_HOMOLOGADO,
} from "../src/modules/legal-process/services/process-service";
import { ProcessLookupResponseSchema } from "../src/modules/legal-process/types";

const scope = { userId: "user-a", companyId: "company-a" };
const payload = {
  usuario_id: scope.userId,
  empresa_id: scope.companyId,
  completo: true,
  items: [{ id: "item-1", name: " Nome " }],
};

describe("catálogos propostos de processos", () => {
  it("mantém a flag fechada sem rede", async () => {
    expect(PROCESS_LOOKUP_CONTRACT_HOMOLOGADO).toBe(false);
    const request = vi.fn();
    const service = createProcessService({ contractApproved: true, request });
    for (const method of [service.getSubjects, service.getClasses, service.getClients])
      await expect(method(scope)).rejects.toMatchObject({ kind: "unavailable" });
    await expect(processService.getClients(scope)).rejects.toMatchObject({ kind: "unavailable" });
    expect(request).not.toHaveBeenCalled();
  });

  it("envia identidade, empresa e sinal nos três catálogos", async () => {
    const request = vi.fn().mockResolvedValue(payload);
    const service = createProcessService({ contractApproved: true, lookupApproved: true, request });
    const controller = new AbortController();
    for (const [method, resource] of [
      [service.getSubjects, "assuntos"],
      [service.getClasses, "classes"],
      [service.getClients, "clientes"],
    ] as const) {
      await expect(method({ ...scope, signal: controller.signal })).resolves.toEqual([
        { id: "item-1", name: "Nome" },
      ]);
      expect(request).toHaveBeenLastCalledWith(
        "/api/v1/casos/catalogos/" + resource,
        expect.objectContaining({
          method: "GET",
          sensitive: true,
          expectedUserId: scope.userId,
          headers: { "X-Expected-Company-Id": scope.companyId },
          signal: expect.any(AbortSignal),
        }),
      );
    }
  });

  it("rejeita identidade ausente, empresa inválida e cancelamento prévio", async () => {
    const request = vi.fn();
    const service = createProcessService({ contractApproved: true, lookupApproved: true, request });
    const controller = new AbortController();
    controller.abort();
    await expect(service.getSubjects({ ...scope, userId: "" })).rejects.toMatchObject({
      kind: "unauthorized",
    });
    await expect(service.getClients({ ...scope, signal: controller.signal })).rejects.toMatchObject(
      { kind: "aborted" },
    );
    await expect(service.getClasses({ ...scope, companyId: "bad/company" })).rejects.toBeDefined();
    expect(request).not.toHaveBeenCalled();
  });

  it("rejeita resposta de outro usuário ou empresa e catálogo incompleto", async () => {
    const request = vi.fn();
    const service = createProcessService({ contractApproved: true, lookupApproved: true, request });
    for (const response of [
      { ...payload, empresa_id: "company-b" },
      { ...payload, usuario_id: "user-b" },
      { ...payload, completo: false },
      { ...payload, items: [{ id: "x", name: "" }] },
      {
        ...payload,
        items: [
          { id: "x", name: "A" },
          { id: "x", name: "B" },
        ],
      },
    ]) {
      request.mockResolvedValueOnce(response);
      await expect(service.getClients(scope)).rejects.toMatchObject({ kind: "invalid_response" });
    }
    expect(ProcessLookupResponseSchema.safeParse(payload).success).toBe(true);
  });

  it("descarta resposta tardia após cancelamento", async () => {
    let finish!: (value: unknown) => void;
    const request = vi.fn().mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const service = createProcessService({ contractApproved: true, lookupApproved: true, request });
    const controller = new AbortController();
    const pending = service.getSubjects({ ...scope, signal: controller.signal });
    controller.abort();
    finish(payload);
    await expect(pending).rejects.toMatchObject({ kind: "aborted" });
  });
});
