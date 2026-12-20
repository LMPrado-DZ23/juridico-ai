import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const componentPath = resolve(process.cwd(), "src/modules/core/components/SofiaCommandCenter.tsx");

describe("FE-14 centro de comando da Sofia", () => {
  it("preserva erro e indisponibilidade em vez de inventar zeros ou status", () => {
    const componentSource = readFileSync(componentPath, "utf8");

    expect(existsSync(resolve(process.cwd(), "src/hooks/use-dashboard.ts"))).toBe(false);
    expect(existsSync(resolve(process.cwd(), "src/services/dashboard/dashboard-service.ts"))).toBe(
      false,
    );
    expect(componentSource).toContain("IntegrationUnavailableNotice");
    expect(componentSource).toContain('"—"');
    expect(componentSource).not.toContain("Detectei 5 contratos");
    expect(componentSource).not.toContain("OPERACIONAL");
    expect(componentSource).not.toContain("PROTEGIDO");
    expect(componentSource).not.toContain("value={100}");
  });
});
