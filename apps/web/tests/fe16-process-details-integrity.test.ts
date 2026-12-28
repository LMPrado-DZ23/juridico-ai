import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createProcessService } from "../src/modules/legal-process/services/process-service";
import { vi } from "vitest";

const root = resolve(process.cwd());

function source(relativePath: string) {
  return readFileSync(resolve(root, relativePath), "utf8");
}

describe("FE-16 integridade da ficha do caso", () => {
  it("não executa consultas Supabase legadas para dados relacionados", () => {
    const service = source("src/modules/legal-process/services/process-service.ts");
    const page = source("src/modules/legal-process/pages/ProcessDetailsPage.tsx");

    // O serviço usa o sinal de sessão do cliente Supabase. Consultas legadas continuam proibidas.
    expect(service).not.toMatch(/\.from\s*\(\s*["'`]/);
    expect(page).not.toContain('from "@/integrations/supabase/client"');
    expect(page).not.toContain('.from("tasks")');
    expect(page).not.toContain('.from("process_events")');
  });

  it("bloqueia dados relacionados sem contrato sem chamar o transporte", async () => {
    const request = vi.fn();
    const service = createProcessService({ contractApproved: true, request });
    const scope = { userId: "user-a", companyId: "company-a" };
    for (const method of [
      service.getParties,
      service.getEvents,
      service.getReminders,
      service.getFees,
    ]) {
      await expect(method("process-a", scope)).rejects.toMatchObject({ kind: "unavailable" });
    }
    expect(request).not.toHaveBeenCalled();
  });

  it("comunica indisponibilidade em vez de transformar ausência de contrato em vazio", () => {
    const service = source("src/modules/legal-process/services/process-service.ts");
    const page = source("src/modules/legal-process/pages/ProcessDetailsPage.tsx");

    expect(service).toContain("Nenhuma consulta legada foi executada");
    expect(page).toMatch(/Tarefas\s+indisponíveis até existir contrato FastAPI tenant-scoped/);
    expect(page).toMatch(/Anotações\s+indisponíveis até existir contrato FastAPI tenant-scoped/);
    expect(page).toContain("tasksUnavailable");
    expect(page).toContain("annotationsUnavailable");
  });
});
