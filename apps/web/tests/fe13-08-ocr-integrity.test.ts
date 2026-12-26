import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-13-08 — OCR fail-closed sem contrato", () => {
  it("não consulta Supabase nem expõe company_id na rota ou serviço", () => {
    const route = source("src/routes/ocr/index.tsx");
    const service = source("src/modules/ocr/services/ocrService.ts");

    for (const content of [route, service]) {
      expect(content).not.toMatch(/@\/integrations\/supabase\/client/);
      expect(content).not.toMatch(/\bsupabase\s*\./);
      expect(content).not.toMatch(/\bcompany_id\b/);
    }
  });

  it("não confirma validação, aceite ou cadastro com toast de sucesso", () => {
    const hook = source("src/modules/ocr/hooks/useOCR.ts");
    const widget = source("src/modules/ocr/components/OCRWidget.tsx");

    expect(hook).not.toMatch(/toast\.(success|info)\s*\(/);
    expect(widget).not.toMatch(/toast\.(success|info)\s*\(/);
    expect(widget).not.toMatch(/Cadastro realizado|Sugestão aceita|Extração validada/i);
  });

  it("não renderiza dados, confiança ou ações como se o OCR estivesse operacional", () => {
    const widget = source("src/modules/ocr/components/OCRWidget.tsx");

    expect(widget).toContain("OCR indisponível");
    expect(widget).toContain(
      "Nenhuma extração, confiança, sugestão, validação, cadastro ou processamento",
    );
    expect(widget).not.toContain("Confirmar Extração");
    expect(widget).not.toContain("Novo Cliente Detectado");
    expect(widget).not.toContain("98% Match");
  });

  it("desabilita consultas automáticas até existir contrato autorizado", () => {
    const hook = source("src/modules/ocr/hooks/useOCR.ts");

    expect(hook).toContain("enabled: false");
    expect(hook).toContain("retry: false");
    expect(hook).toContain("refetchOnWindowFocus: false");
  });
});
