import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const files = {
  sofia: resolve(process.cwd(), "src/modules/reports/components/SofiaMetricsDashboard.tsx"),
  beta: resolve(process.cwd(), "src/modules/reports/components/BetaUsageDashboard.tsx"),
  service: resolve(process.cwd(), "src/modules/reports/services/report-service.ts"),
};

describe("FE-14 integridade dos relatórios", () => {
  it("não declara telemetria ou exportação concluída sem contrato validado", () => {
    const sofia = readFileSync(files.sofia, "utf8");
    const beta = readFileSync(files.beta, "utf8");
    const service = readFileSync(files.service, "utf8");

    expect(sofia).toContain("IntegrationUnavailableNotice");
    expect(beta).toContain("IntegrationUnavailableNotice");
    expect(sofia).not.toContain("GATEWAY ONLINE");
    expect(sofia).not.toContain("4 Ativos");
    expect(beta).not.toContain("beta_usage_dashboard");
    expect(service).not.toContain("return true");
    expect(service).toContain("arquivo validado");
  });
});
