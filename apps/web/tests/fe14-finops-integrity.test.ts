import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");

describe("FE-14-13 integridade do FinOps", () => {
  it("não monta consultas Supabase legadas nem gráficos sem contrato", async () => {
    const source = await readFile(
      resolve(root, "src/modules/reports/components/FinOpsDashboard.tsx"),
      "utf8",
    );

    expect(source).not.toContain("@/integrations/supabase/client");
    expect(source).not.toContain("useQuery");
    expect(source).not.toContain("recharts");
    expect(source).toContain("contrato operacional tenant-scoped");
    expect(source).toContain("nenhum valor estimado é apresentado como medição");
  });

  it("mantém leitura e exportação de relatório bloqueadas até existir API oficial", async () => {
    const source = await readFile(
      resolve(root, "src/modules/reports/services/report-service.ts"),
      "utf8",
    );

    expect(source).not.toContain("@/integrations/supabase/client");
    expect(source).toContain("API FastAPI tenant-scoped");
    expect(source).toContain('return unavailable(type, "Leitura")');
    expect(source).toContain('return unavailable(type, "Exportação")');
  });
});
