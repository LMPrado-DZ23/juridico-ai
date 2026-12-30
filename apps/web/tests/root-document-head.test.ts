import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const rootRoute = readFileSync(resolve(process.cwd(), "src/routes/__root.tsx"), "utf8");

describe("documento raiz", () => {
  it("mantém um título padrão para rotas sem metadados próprios", () => {
    expect(rootRoute).toContain('title: "DZ23 Jurídico.IA"');
  });
});
