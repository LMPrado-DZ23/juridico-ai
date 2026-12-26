import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const authHook = readFileSync(resolve(process.cwd(), "src/hooks/use-auth.ts"), "utf8");

describe("FE-20-03 — isolamento do cache na troca de empresa", () => {
  it("preserva queries de identidade e invalida somente dados de negócio", () => {
    expect(authHook).toContain('new Set(["session", "profile", "permissions", "feature-flags"])');
    expect(authHook).toContain("queryClient.removeQueries");
    expect(authHook).not.toContain("queryClient.clear()");
  });
});
