import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(process.cwd());

function source(relativePath: string) {
  return readFileSync(resolve(root, relativePath), "utf8");
}

describe("FE-16 integridade da ficha do caso", () => {
  it("não executa consultas Supabase legadas para dados relacionados", () => {
    const service = source("src/modules/legal-process/services/process-service.ts");
    const page = source("src/modules/legal-process/pages/ProcessDetailsPage.tsx");

    expect(service).not.toContain('from "@/integrations/supabase/client"');
    expect(service).not.toContain('.from("process_');
    expect(page).not.toContain('from "@/integrations/supabase/client"');
    expect(page).not.toContain('.from("tasks")');
    expect(page).not.toContain('.from("process_events")');
  });

  it("comunica indisponibilidade em vez de transformar ausência de contrato em vazio", () => {
    const service = source("src/modules/legal-process/services/process-service.ts");
    const page = source("src/modules/legal-process/pages/ProcessDetailsPage.tsx");

    expect(service).toContain("Nenhuma consulta legada foi executada");
    expect(page).toContain("Tarefas indisponíveis até existir contrato FastAPI tenant-scoped");
    expect(page).toContain("Anotações indisponíveis até existir contrato FastAPI tenant-scoped");
    expect(page).toContain("tasksUnavailable");
    expect(page).toContain("annotationsUnavailable");
  });
});
