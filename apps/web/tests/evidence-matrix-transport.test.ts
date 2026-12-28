import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/components/EvidenceMatrixTab.tsx"),
  "utf8",
);

describe("FE-07-03 transporte da pesquisa e validação jurídica", () => {
  it("usa o cliente comum com contrato para matriz, pesquisa e validador", () => {
    expect(source).toMatch(
      /import\s*\{[^}]*\bapiRequest\b[^}]*\}\s*from\s*"@\/services\/api-client"/,
    );
    expect(source).toContain("schema: MatrizPayloadSchema");
    expect(source).toContain("schema: PesquisaResponseSchema");
    expect(source).toContain("schema: ValidatorResultSchema");
    expect(source).toContain('apiRequest("/api/v1/citacoes/validar"');
    expect(source).toContain("/api/v1/pesquisa?");
    expect(source).not.toMatch(/\bfetch\s*\(/);
  });
});
