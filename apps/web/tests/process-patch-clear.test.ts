import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { createProcessService } from "../src/modules/legal-process/services/process-service";

beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

describe("limpeza explícita na edição de processo", () => {
  it("envia null para campos apagados e preserva zero em centavos", async () => {
    const request = vi
      .fn()
      .mockResolvedValue({ id: "case", title: "Caso", status: "aberto", created_at: "2026-01-01" });
    const service = createProcessService({ contractApproved: true, request });
    const scope = { userId: "user-a", companyId: "company-a" };
    await service.updateProcess(
      "case",
      { class_id: "", subject_id: "", responsible_user_id: "", value: null },
      scope,
    );
    expect(request.mock.calls[0]?.[1]).toMatchObject({
      method: "PATCH",
      body: { class_id: null, subject_id: null, responsible_user_id: null, value: null },
    });
    await service.updateProcess("case", { value: 0 }, scope);
    expect(request.mock.calls[1]?.[1].body).toEqual({ value: 0 });
    await service.updateProcess("case", { value: 12.34 }, scope);
    expect(request.mock.calls[2]?.[1].body).toEqual({ value: 1234 });
    await service.updateProcess("case", { title: "Novo" }, scope);
    expect(request.mock.calls[3]?.[1].body).toEqual({ title: "Novo" });
  });
});
