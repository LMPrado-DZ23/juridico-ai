import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-areas/pages/LegalAreasPage.tsx"),
  "utf8",
);

describe("FE-20-38 catálogo de áreas: composição editorial", () => {
  it("mantém o título como primeiro ponto de hierarquia", () => {
    expect(source).toContain('<h1 className="text-4xl font-semibold');
    expect(source).not.toContain("uppercase tracking-[0.2em]");
  });

  it("usa contêiner completo para o aviso de planejamento", () => {
    expect(source).toContain("rounded-md border border-violet-200 bg-white p-5 text-sm leading-6");
    expect(source).not.toContain("border-l-2 border-violet-500");
  });
});
