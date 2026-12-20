import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-20-19 fronteira fail-closed de BI", () => {
  it("mantém indicadores ocultos e remove RPCs/gráficos legados sem consumidores", () => {
    const page = read("src/modules/bi/pages/BiDashboardPage.tsx");

    expect(page).toContain("Indicadores do negócio");
    expect(page).toContain("FastAPI tenant-scoped");
    expect(page).toContain("nenhuma ausência será convertida em zero");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("get_bi_executive_summary");
    expect(existsSync(resolve(process.cwd(), "src/modules/bi/hooks/useBiData.ts"))).toBe(false);
    expect(existsSync(resolve(process.cwd(), "src/modules/bi/components/Charts.tsx"))).toBe(false);
  });
});
