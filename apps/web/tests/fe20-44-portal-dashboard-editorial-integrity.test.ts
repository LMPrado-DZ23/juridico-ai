import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(
  path.resolve(process.cwd(), "src/routes/portal-cliente/index.tsx"),
  "utf8",
);

describe("FE-20-44 portal do cliente: hierarquia editorial", () => {
  it("mantém título institucional e cartões sem aparência de template", () => {
    expect(source).toContain("Portal do cliente / visão autorizada");
    expect(source).toContain('className="text-3xl font-semibold tracking-tight"');
    expect(source).toContain("rounded-md border border-border bg-card shadow-none");
    expect(source).not.toContain('className="text-3xl font-bold tracking-tight"');
  });

  it("preserva o escopo da identidade e os estados reais da API", () => {
    expect(source).toContain("PortalRouteGuard");
    expect(source).toContain("usePortalData");
    expect(source).toContain("usePortalProcesses");
    expect(source).toContain("Nenhum processo foi disponibilizado para esta identidade.");
  });
});
