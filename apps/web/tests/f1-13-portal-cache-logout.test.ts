import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const authHook = readFileSync(resolve(process.cwd(), "src/hooks/use-auth.ts"), "utf8");

describe("F1-13 — cache sensível do Portal no logout", () => {
  it("remove resumo e processos quando a sessão termina", () => {
    expect(authHook).toMatch(/removeQueries\(\{ queryKey: \["portal-summary"\] \}\)/);
    expect(authHook).toMatch(/removeQueries\(\{ queryKey: \["portal-processes"\] \}\)/);
  });
});
