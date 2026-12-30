import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const rootPackagePath = resolve(process.cwd(), "../../package.json");

describe("scripts raiz do workspace frontend", () => {
  it("orquestra build, lint, tipos, testes e E2E dos workspaces declarados", () => {
    const rootPackage = JSON.parse(readFileSync(rootPackagePath, "utf8")) as {
      workspaces: string[];
      scripts: Record<string, string>;
    };

    expect(rootPackage.workspaces).toContain("apps/*");
    expect(rootPackage.workspaces).toContain("packages/*");

    for (const scriptName of ["build", "lint", "typecheck", "test", "test:e2e"]) {
      expect(rootPackage.scripts[scriptName], `script raiz ${scriptName}`).toBeTruthy();
    }

    expect(rootPackage.scripts.build).toContain("build:web");
    expect(rootPackage.scripts.build).toContain("build:desktop");
    for (const scriptName of ["lint", "typecheck", "test"]) {
      expect(rootPackage.scripts[scriptName]).toContain(":web");
      expect(rootPackage.scripts[scriptName]).toContain(":mobile");
      expect(rootPackage.scripts[scriptName]).toContain(":desktop");
    }
    expect(rootPackage.scripts["test:e2e"]).toContain("test:e2e:web");
    expect(rootPackage.scripts["test:e2e"]).toContain("test:e2e:mobile");
  });
});
