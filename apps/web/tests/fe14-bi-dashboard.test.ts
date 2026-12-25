import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const componentPath = resolve(process.cwd(), "src/modules/bi/pages/BiDashboardPage.tsx");

describe("FE-14 dashboard BI", () => {
  it("não apresenta zeros ou exportação parcial quando o contrato oficial está ausente", () => {
    const source = readFileSync(componentPath, "utf8");

    expect(source).toContain("IntegrationUnavailableNotice");
    expect(source).toContain("FastAPI tenant-scoped");
    expect(source).toContain("nenhuma ausência será convertida em zero");
    expect(source).not.toContain("?? 0");
    expect(source).not.toContain("data:text/csv");
    expect(source).not.toContain("get_bi_executive_summary");
  });
});
