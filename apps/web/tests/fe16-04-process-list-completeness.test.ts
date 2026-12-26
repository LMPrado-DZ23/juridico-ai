import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/pages/ProcessesListPage.tsx"),
  "utf8",
);

describe("FE-16-04 integridade de completude na lista de casos", () => {
  it("não transforma ausência de contadores em autos completos", () => {
    expect(source).toContain("Completude dos autos não é determinada nesta lista");
    expect(source).toContain("contadores separados de arquivos e páginas");
    expect(source).toMatch(/A ausência desses contadores não declara os autos\s+completos/);
    expect(source).not.toContain("Completude confirmada");
    expect(source).not.toContain("Badge>Autos completos");
  });
});
