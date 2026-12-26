import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/core/components/RealEstateModule.tsx"),
  "utf8",
);

describe("FE-20-43 imobiliário: honestidade de dados e consistência visual", () => {
  it("não apresenta números, contratos ou métricas fictícias como operação real", () => {
    expect(source).toContain("disponibilidade a validar");
    expect(source).toContain("Nenhum contrato disponível");
    expect(source).toContain("planejados para validação");
    expect(source).not.toContain("automatizados");
    expect(source).not.toContain("124");
    expect(source).not.toContain("15% dos seus contratos");
    expect(source).not.toContain("3 fiadores");
    expect(source).not.toContain("Serasa");
  });

  it("mantém hierarquia institucional e evita padrões visuais de template", () => {
    expect(source).toContain("font-semibold tracking-tight");
    expect(source).not.toContain("font-black tracking-tight");
    expect(source).not.toContain("hover:shadow-xl");
    expect(source).not.toContain("border-none");
  });
});
