import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-15 landing pública responsiva", () => {
  it("mantém navegação desktop somente em telas largas", () => {
    const landing = read("src/routes/index.tsx");

    expect(landing.match(/className="hidden items-center gap-3 xl:flex"/g)).toHaveLength(2);
    expect(landing).toMatch(/className="[^"]*focus-visible:outline-blue-700 xl:hidden"/);
    expect(landing).toContain('aria-haspopup="dialog"');
    expect(landing).toContain('aria-label="Navegação principal móvel"');
    expect(landing).toContain("menu.current?.showModal()");
    expect(landing).not.toContain("gap-3 md:flex");
  });
});
