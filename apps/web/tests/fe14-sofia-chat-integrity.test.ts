import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceFile = resolve(process.cwd(), "src/modules/ai/pages/SofiaPage.tsx");

describe("FE-14 integridade do chat Sofia", () => {
  it("mantém o chat fail-closed sem contrato autorizado", () => {
    const source = readFileSync(sourceFile, "utf8");

    expect(source).toContain("Sofia Chat indisponível neste ambiente");
    expect(source).toContain(
      "Nenhuma conversa, mensagem, memória ou chamada de modelo foi iniciada",
    );
    expect(source).not.toContain("supabase.functions.invoke");
    expect(source).not.toContain("company_id");
    expect(source).not.toContain("setInput");
  });
});
