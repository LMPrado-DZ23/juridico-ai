import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const componentPath = resolve(
  process.cwd(),
  "src/modules/core/components/BusinessTelemetryDashboard.tsx",
);

describe("FE-14 telemetria de negócio", () => {
  it("não apresenta telemetria fixa como dado ao vivo", () => {
    const source = readFileSync(componentPath, "utf8");

    expect(source).toContain("IntegrationUnavailableNotice");
    expect(source).toMatch(/dados\s+verificáveis/);
    expect(source).not.toContain("Live Telemetry Active");
    expect(source).not.toContain("R$ 42.500");
    expect(source).not.toContain("funnelData");
    expect(source).not.toContain("mrrData");
    expect(source).not.toContain("retentionData");
  });
});
