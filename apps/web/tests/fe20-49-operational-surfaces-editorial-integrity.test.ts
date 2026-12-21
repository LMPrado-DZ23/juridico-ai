import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const files = [
  "src/modules/agenda/pages/AgendaPage.tsx",
  "src/modules/signatures/pages/SignaturesListPage.tsx",
  "src/modules/workflow/pages/WorkflowPage.tsx",
];

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

describe("FE-20-49 superfícies operacionais: composição editorial fail-closed", () => {
  it("usa contexto editorial e cards institucionais nas três telas", () => {
    for (const file of files) {
      const source = read(file);
      expect(source).toContain(
        "text-[11px] font-semibold uppercase tracking-[0.18em] text-primary",
      );
      expect(source).toContain("text-3xl font-semibold tracking-tight");
      expect(source).toContain("border-border shadow-none");
      expect(source).not.toContain("text-3xl font-bold tracking-tight");
    }
  });

  it("preserva guards e mensagens de indisponibilidade", () => {
    const sources = files.map(read).join("\n").replace(/\s+/g, " ");

    expect(sources).toContain("PermissionGate");
    expect(sources).toContain("contrato FastAPI/MCP tenant-scoped");
    expect(sources).toMatch(/nenhum evento/i);
    expect(sources).toContain("Nenhum status, signatário");
    expect(sources).toContain("Nenhum registro, estágio");
  });
});
