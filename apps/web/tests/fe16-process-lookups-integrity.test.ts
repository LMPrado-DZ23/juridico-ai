import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  createProcessService,
  PROCESS_LOOKUP_CONTRACT_HOMOLOGADO,
} from "../src/modules/legal-process/services/process-service";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/hooks/use-process.ts"),
  "utf8",
);

describe("FE-16 integridade dos lookups de processo", () => {
  it("não consulta classes ou assuntos por Supabase legado", () => {
    expect(source).not.toContain('from "@/integrations/supabase/client"');
    expect(source).not.toMatch(/\.from\s*\(/);
  });

  it("falha fechado enquanto não houver contrato tenant-scoped homologado", async () => {
    expect(PROCESS_LOOKUP_CONTRACT_HOMOLOGADO).toBe(false);
    const request = vi.fn();
    const service = createProcessService({ contractApproved: true, request });
    const scope = { userId: "user-a", companyId: "company-a" };
    for (const method of [service.getClasses, service.getSubjects, service.getClients]) {
      await expect(method(scope)).rejects.toMatchObject({ kind: "unavailable" });
    }
    expect(request).not.toHaveBeenCalled();
  });
});
