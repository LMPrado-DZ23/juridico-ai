import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sw = readFileSync(resolve(process.cwd(), "public/sw.js"), "utf8").replace(/\r\n/g, "\n");
const root = readFileSync(resolve(process.cwd(), "src/routes/__root.tsx"), "utf8").replace(
  /\r\n/g,
  "\n",
);

describe("F1-10 — fronteira de cache e sessão privada", () => {
  it("não intercepta APIs nem requisições autenticadas no service worker", () => {
    expect(sw).toMatch(/self\.location\.origin \+ ['"]\/api\//);
    expect(sw).toMatch(/headers\.has\(['"]Authorization['"]\)/);
    expect(sw).toMatch(/credentials === ['"]include['"]/);
  });

  it("não registra identificadores ou e-mail no listener global de autenticação", () => {
    expect(root).not.toMatch(/session\?\.user\?\.email/);
    expect(root).not.toMatch(/session\?\.user\?\.id/);
    expect(root).toMatch(/removeQueries\(\{\s*predicate:/);
  });
});
