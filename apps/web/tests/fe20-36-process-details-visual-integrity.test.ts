import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
  "utf8",
);

describe("FE-20-36 ficha do caso: linguagem visual consistente", () => {
  it("usa contêineres completos em cartões de prazo, sem barra decorativa lateral", () => {
    expect(source).toContain('className="overflow-hidden border border-primary/15 shadow-sm"');
    expect(source).not.toContain("border-l-4 border-l-primary");
  });

  it("mantém ações bloqueadas com controles discretos e consistentes", () => {
    expect(source).toContain('className="rounded-md"');
    expect(source).not.toContain('className="rounded-full" disabled');
    expect(source).toContain('title="Ação aguardando contrato do backend"');
  });
});
