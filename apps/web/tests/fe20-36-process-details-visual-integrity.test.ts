import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/components/ConfirmedDeadlinesPanel.tsx"),
  "utf8",
);

describe("FE-20-36 ficha do caso: linguagem visual consistente", () => {
  it("usa contêineres completos em cartões de prazo, sem barra decorativa lateral", () => {
    expect(source).toContain('className="space-y-4 rounded-lg border bg-card p-5"');
    expect(source).not.toContain("border-l-4 border-l-primary");
  });

  it("mantém ações condicionadas à autorização e à confirmação", () => {
    expect(source).toContain("canConfirm &&");
    expect(source).toContain("disabled={!date || !confirmed || action.isPending}");
    expect(source).toContain('className="min-h-11 rounded-md border px-4"');
  });
});
