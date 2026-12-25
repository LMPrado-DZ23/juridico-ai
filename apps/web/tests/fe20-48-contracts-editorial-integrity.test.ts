import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

const files = [
  "src/modules/contracts/pages/ContractsListPage.tsx",
  "src/modules/contracts/pages/ContractEditorPage.tsx",
  "src/modules/contracts/pages/ContractDetailsPage.tsx",
];

describe("FE-20-48 contratos: composição editorial fail-closed", () => {
  it("usa hierarquia institucional nas três telas", () => {
    for (const file of files) {
      const source = read(file);
      expect(source).toContain(
        "text-[11px] font-semibold uppercase tracking-[0.18em] text-primary",
      );
      expect(source).toContain("text-3xl font-semibold tracking-tight");
      expect(source).not.toContain("text-3xl font-bold tracking-tight");
      expect(source).not.toContain("rounded-lg border p-6");
    }
  });

  it("preserva autorização e bloqueio das operações sem contrato", () => {
    const sources = files.map(read).join("\n").replace(/\s+/g, " ");

    expect(sources).toContain("PermissionGate");
    expect(sources).toContain("contrato backend tenant-scoped");
    expect(sources).toContain("Nenhum contrato foi salvo");
    expect(sources).toContain("Nenhum dado, URL, download, assinatura ou atualização");
  });
});
