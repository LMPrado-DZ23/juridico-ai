import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-20-57: superfícies autenticadas com composição editorial", () => {
  const surfaces = [
    ["src/routes/whatsapp/index.tsx", "Comunicação / integrações"],
    ["src/routes/ocr/index.tsx", "Documentos / processamento"],
    ["src/routes/minha-empresa.tsx", "Conta / organização"],
    ["src/modules/legal-documents/pages/LegalDraftsPage.tsx", "Documentos / revisão humana"],
    ["src/modules/reports/components/FinOpsDashboard.tsx", "Relatórios / governança"],
  ] as const;

  it("usa contexto editorial e títulos moderados nas cinco superfícies", () => {
    for (const [path, kicker] of surfaces) {
      const source = read(path);

      expect(source).toContain(kicker);
      expect(source).toContain("font-serif text-3xl font-semibold tracking-tight");
      expect(source).not.toContain("text-3xl font-bold tracking-tight");
    }
  });

  it("preserva os bloqueios de integração e os contratos fail-closed", () => {
    expect(read("src/routes/whatsapp/index.tsx")).toContain("IntegrationDisabledBanner");
    expect(read("src/routes/ocr/index.tsx")).toContain("OCRWidget");
    expect(read("src/routes/minha-empresa.tsx")).toContain('permission="settings.view"');
    expect(read("src/modules/legal-documents/pages/LegalDraftsPage.tsx")).toContain(
      'permission="draft.view"',
    );
    expect(read("src/modules/reports/components/FinOpsDashboard.tsx")).toContain(
      "IntegrationUnavailableNotice",
    );
  });
});
