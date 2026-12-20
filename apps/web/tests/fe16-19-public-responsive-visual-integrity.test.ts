import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-15 landing pública responsiva", () => {
  it("mantém navegação desktop somente em telas largas", () => {
    const landing = read("src/routes/index.tsx");

    expect(landing).toContain('className="hidden items-center gap-7 lg:flex"');
    expect(landing).toContain('className="hidden items-center gap-3 lg:flex"');
    expect(landing).toMatch(/className="[^"]*rounded-md p-2 text-\[#10263a\][^"]*lg:hidden/);
    expect(landing).toMatch(/className="[^"]*border-t border-\[#d9dee5\] px-5 py-4 lg:hidden/);
    expect(landing).not.toContain("gap-7 md:flex");
  });
});
