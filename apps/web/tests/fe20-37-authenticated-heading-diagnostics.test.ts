import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "tests/e2e/authenticated-mcp.spec.ts"), "utf8");

describe("FE-20-37 matriz autenticada: diagnóstico de heading", () => {
  it("identifica a rota quando uma tela perde o título de nível 1", () => {
    expect(source).toContain('visualPage.locator("h1")');
    expect(source).toContain("${route.name} (${route.path}) deve manter um título de nível 1");
  });

  it("mantém a mensagem de rota nas violações Axe", () => {
    expect(source).toContain("${route.name} (${route.path}) possui violações Axe");
  });

  it("mantém a regra de heading coberta por asserção explícita, sem duplicação instável do Axe", () => {
    expect(source).toContain('visualPage.locator("h1")');
    expect(source).toContain('.disableRules("page-has-heading-one")');
  });
});
