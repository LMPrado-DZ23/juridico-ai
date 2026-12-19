import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const componentPath = resolve(process.cwd(), "src/modules/core/components/ExecutiveDashboard.tsx");

describe("FE-14 executivo", () => {
  it("não apresenta métricas executivas fixas ou simuladas", () => {
    const source = readFileSync(componentPath, "utf8");

    expect(source).toContain("IntegrationUnavailableNotice");
    expect(source).toMatch(/métricas\s+verificáveis/);
    expect(source).not.toContain("1.284");
    expect(source).not.toContain("R$ 124.800");
    expect(source).not.toContain("Dados simulados");
    expect(source).not.toContain("value={84}");
  });
});
