import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const source = read("src/routes/precos.tsx");

describe("FE-20-39 planos: composição editorial e honestidade comercial", () => {
  it("mantém hierarquia institucional e encaminha a rota anterior", () => {
    const legacy = read("src/routes/planos.tsx");
    expect(legacy).toContain('redirect({ to: "/precos", replace: true, statusCode: 301 })');
    expect(source).toContain("<PublicPageShell>");
    expect(source).toMatch(/<h1[^>]*font-serif[^>]*font-semibold[^>]*>/);
    expect(source).not.toContain("font-black");
    expect(source).not.toContain("text-7xl");
  });

  it("não inventa preços ou promete oferta específica sem aprovação", () => {
    expect(source).toContain("Preços em definição");
    expect(source).toContain("As condições serão informadas após aprovação");
    expect(source).toContain('to="/piloto"');
    expect(source.replace(/\s+/g, " ")).toContain(
      "A solicitação não garante acesso ou condições comerciais.",
    );
    expect(source).not.toMatch(/IA DZ23|DZ23 Jurídico\.IA/i);
    expect(source).not.toMatch(/R\$|\bBRL\b|grandes departamentos jurídicos e tribunais/i);
  });
});
