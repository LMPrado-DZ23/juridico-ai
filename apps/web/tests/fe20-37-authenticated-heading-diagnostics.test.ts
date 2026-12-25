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

  it("mantém todas as regras Axe ativas e espera a área autenticada estabilizar", () => {
    expect(source).toContain('visualPage.locator("h1")');
    expect(source).not.toContain('.disableRules("page-has-heading-one")');
    expect(source).toContain(
      "const axeResults = await new AxeBuilder({ page: visualPage }).analyze()",
    );
    expect(source).toContain("Carregando área segura…");
    expect(source).toContain("performance.now() - target.__dz23VisualStableSince >= 500");
    expect(source).toContain("visualRoutes.length");
  });
});
