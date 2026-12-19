import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceFile = resolve(process.cwd(), "src/modules/ai/pages/SofiaPage.tsx");

describe("FE-14 integridade do chat Sofia", () => {
  it("não atribui confiança padrão nem persiste resposta vazia", () => {
    const source = readFileSync(sourceFile, "utf8");

    expect(source).not.toContain("0.95");
    expect(source).toContain("A Sofia não retornou uma resposta verificável.");
    expect(source).toContain("confidenceScore =");
    expect(source).toContain("response.content");
  });
});
