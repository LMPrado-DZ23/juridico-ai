import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

describe("FE-20-50 processos e debate: acabamento editorial", () => {
  it("padroniza a hierarquia visual das duas superfícies", () => {
    const processes = read("src/modules/legal-process/pages/ProcessesListPage.tsx");
    const debate = read("src/modules/legal-process/pages/DebateListPage.tsx");

    for (const source of [processes, debate]) {
      expect(source).toContain(
        "text-[11px] font-semibold uppercase tracking-[0.18em] text-primary",
      );
      expect(source).toContain("text-3xl font-semibold tracking-tight");
      expect(source).not.toContain("text-3xl font-bold tracking-tight");
    }
    expect(debate).toContain("border-border shadow-none");
  });

  it("preserva filtros, permissões e a abertura do debate na ficha", () => {
    const processes = read("src/modules/legal-process/pages/ProcessesListPage.tsx");
    const debate = read("src/modules/legal-process/pages/DebateListPage.tsx");

    expect(processes).toContain("PermissionGate");
    expect(processes).toContain("handleExport");
    expect(processes).toContain("useProcessListPage");
    expect(debate).toContain("useProcesses");
    expect(debate).toContain("?aba=debate");
    expect(debate).toContain("Motor de debate não verificado");
  });
});
