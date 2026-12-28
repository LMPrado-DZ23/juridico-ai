import { beforeEach, describe, expect, it, vi } from "vitest";

const apiRequestMock = vi.hoisted(() => vi.fn());
vi.mock("../src/services/api-client", () => ({ apiRequest: apiRequestMock }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: {},
  legacySessionSignal: () => new AbortController().signal,
}));

import { createProcessService } from "../src/modules/legal-process/services/process-service";
const processService = createProcessService({ contractApproved: true });

const scope = { userId: "user-a", companyId: "company-a" };

const processResponse = {
  id: "00000000-0000-0000-0000-000000000001",
  title: "Caso sintético",
  status: "active",
  priority: "high",
  created_at: "2026-01-01T00:00:00Z",
  value: 125000,
  class_id: "class-1",
  subject_id: "subject-1",
};

const formData = {
  title: "Caso sintético",
  process_number: "0000001-00.2026.8.00.0001",
  client_id: "client-1",
  court: "JEC",
  court_branch: "Unidade sintética",
  status: "active",
  priority: "high",
  class_id: "class-1",
  subject_id: "subject-1",
  value: 1250,
  description: "Descrição sintética",
};

describe("processService", () => {
  it("preserva o total autorizado e identifica respostas truncadas ou sem total", async () => {
    apiRequestMock.mockResolvedValueOnce({ items: [processResponse], total: 101 });
    const page = await processService.listProcessPage({}, scope);
    expect(page.items).toHaveLength(1);
    expect(page.total).toBe(101);
    apiRequestMock.mockResolvedValueOnce([processResponse]);
    expect((await processService.listProcessPage({}, scope)).total).toBeNull();
    apiRequestMock.mockResolvedValueOnce({ items: [processResponse], total: 0 });
    await expect(processService.listProcessPage({}, scope)).rejects.toThrow();
  });

  beforeEach(() => {
    apiRequestMock.mockReset();
    apiRequestMock.mockResolvedValue(processResponse);
  });

  it("consulta a lista pelo cliente comum sem enviar tenant ou empresa pelo navegador", async () => {
    apiRequestMock.mockResolvedValueOnce([processResponse]);

    const result = await processService.listProcesses(
      {
        search: "Caso sintético",
        priority: "low",
        responsible_id: "responsavel-sintetico",
      },
      scope,
    );

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/api/v1/casos?q=Caso+sint%C3%A9tico&priority=low&responsible_id=responsavel-sintetico",
      expect.objectContaining({ method: "GET" }),
    );
    expect(apiRequestMock.mock.calls[0]?.[1]).toMatchObject({
      sensitive: true,
      expectedUserId: "user-a",
      headers: { "X-Expected-Company-Id": "company-a" },
    });
    expect(result.map((item) => item.title)).toEqual(["Caso sintético"]);
  });

  it("envia criação para FastAPI, inclui campos do formulário e converte reais para centavos", async () => {
    const result = await processService.createProcess(formData, scope);

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/api/v1/casos",
      expect.objectContaining({
        method: "POST",
        body: expect.objectContaining({
          value: 125000,
          class_id: "class-1",
          subject_id: "subject-1",
        }),
      }),
    );
    expect(result.value).toBe(1250);
  });

  it("usa PATCH sem enviar tenant e mantém resposta em reais", async () => {
    const result = await processService.updateProcess(
      "case/1",
      { title: "Atualizado", value: 10 },
      scope,
    );

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/api/v1/casos/case%2F1",
      expect.objectContaining({ method: "PATCH", body: { title: "Atualizado", value: 1000 } }),
    );
    expect(apiRequestMock.mock.calls[0]?.[1]).toMatchObject({
      expectedUserId: "user-a",
      headers: { "X-Expected-Company-Id": "company-a" },
    });
    expect(result.value).toBe(1250);
  });

  it("valida o 204 do arquivamento sem escrever no Supabase legado", async () => {
    apiRequestMock.mockResolvedValueOnce(undefined);

    await expect(processService.archiveProcess("case-1", scope)).resolves.toBeUndefined();
    expect(apiRequestMock).toHaveBeenCalledWith(
      "/api/v1/casos/case-1/arquivar",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
