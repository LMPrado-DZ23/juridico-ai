import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceRoot = resolve(process.cwd(), "src");

describe("FE-14: remoção de superfícies herdadas simuladas", () => {
  it("mantém uma única entrada de login por rota", () => {
    expect(existsSync(resolve(sourceRoot, "pages/auth/LoginPage.tsx"))).toBe(false);
    expect(existsSync(resolve(sourceRoot, "routes/auth/login.tsx"))).toBe(true);
  });

  it("não injeta cláusulas nem aguarda artificialmente a Sofia", () => {
    const editor = readFileSync(
      resolve(sourceRoot, "modules/contracts/pages/ContractEditorPage.tsx"),
      "utf8",
    );

    expect(editor).not.toContain("setTimeout");
    expect(editor).not.toContain("Cláusula Adicional Sugerida");
    expect(editor).toContain("IntegrationUnavailableNotice");
  });
});
