import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "src");

describe("FE-20-26: remoção de hooks Supabase órfãos", () => {
  it("não mantém consultas de Sofia, dashboard ou chat sem consumidores", () => {
    const files = [
      "hooks/use-sofia.ts",
      "hooks/use-dashboard.ts",
      "services/dashboard/dashboard-service.ts",
      "hooks/use-chat.ts",
      "services/health-audit.ts",
    ];

    for (const file of files) expect(existsSync(resolve(root, file))).toBe(false);
  });

  it("preserva o Command Center como superfície não operacional", () => {
    const component = readFileSync(
      resolve(root, "modules/core/components/SofiaCommandCenter.tsx"),
      "utf8",
    );
    expect(component).toContain("dados exibidos dependem do serviço tenant-scoped");
    expect(component).toContain("IntegrationUnavailableNotice");
    expect(component).not.toMatch(/supabase|OPERACIONAL|Detectei 5 contratos/);
  });
});
