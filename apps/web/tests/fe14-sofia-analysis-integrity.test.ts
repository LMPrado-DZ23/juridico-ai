import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceFile = resolve(process.cwd(), "src/hooks/use-sofia.ts");
const centralFile = resolve(process.cwd(), "src/modules/ai/components/SofiaEnterpriseCentral.tsx");

describe("FE-14 integridade da análise Sofia", () => {
  it("não fabrica confiança nem fonte jurídica quando a resposta não as fornece", () => {
    const source = readFileSync(sourceFile, "utf8");

    expect(source).not.toContain("Math.random");
    expect(source).not.toContain("Contexto Legal Geral");
    expect(source).toContain("trustScore =");
    expect(source).toContain("const sources = Array.isArray");
    expect(source).toContain("O motor da Sofia não retornou conteúdo verificável.");
  });

  it("não apresenta confiança nula como percentual real", () => {
    const central = readFileSync(centralFile, "utf8");

    expect(central).toContain('analysis.trust_score == null ? "—"');
    expect(central).toContain("analysis.trust_score == null ? null");
  });
});
