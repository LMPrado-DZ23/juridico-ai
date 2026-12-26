import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "src/routes/planos.tsx"), "utf8");

describe("FE-20-39 planos: composição editorial e honestidade comercial", () => {
  it("mantém hierarquia institucional sem tipografia superdimensionada", () => {
    expect(source).toContain(
      'className="mb-6 text-4xl font-semibold tracking-tight text-slate-900 lg:text-5xl"',
    );
    expect(source).not.toContain("text-5xl lg:text-7xl font-black");
    expect(source).not.toContain("font-black text-muted-foreground uppercase tracking-widest");
  });

  it("não promete oferta específica sem contrato comprovado", () => {
    expect(source).toContain("O escopo é definido antes da ativação");
    expect(source).not.toContain("grandes departamentos jurídicos e tribunais");
  });
});
