import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "src");

describe("FE-20-25: Core sem serviços Supabase órfãos", () => {
  it("remove as superfícies legadas que não possuem consumidores", () => {
    const files = [
      "modules/core/services/coreService.ts",
      "modules/core/hooks/useCore.ts",
      "modules/core/services/telemetryService.ts",
      "services/telemetry-service.ts",
    ];

    for (const file of files) expect(existsSync(resolve(root, file))).toBe(false);
  });

  it("mantém a assinatura bloqueada e a Edge Function sem efeito operacional", () => {
    const page = readFileSync(
      resolve(root, "modules/signatures/pages/SignaturesListPage.tsx"),
      "utf8",
    );
    const edge = readFileSync(
      resolve(process.cwd(), "supabase/functions/zapsign-integration/index.ts"),
      "utf8",
    );

    expect(page).toContain("Sign Engine indisponível");
    expect(edge).toContain("status: 503");
    expect(edge).not.toContain("ZAPSIGN_API_KEY");
  });
});
