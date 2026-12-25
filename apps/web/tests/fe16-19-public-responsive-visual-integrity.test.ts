import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(file: string): string {
  return readFileSync(resolve(process.cwd(), file), "utf8");
}

describe("FE-04-15 landing pública responsiva", () => {
  it("mantém navegação desktop somente em telas largas", () => {
    const landing = read("src/routes/index.tsx");
    expect(landing).toMatch(
      /<nav[^>]*aria-label="Navegação principal"[^>]*className="hidden[^"]*xl:flex"/,
    );
    expect(landing).toMatch(/className="hidden[^"]*xl:flex"/);
    expect(landing).toMatch(/xl:hidden"\s+aria-label="Abrir menu"/);
    expect(landing).toContain('aria-label="Navegação principal móvel"');
    expect(landing).toContain("menu.current?.showModal()");
    expect(landing).toContain("menu.current?.close()");
    expect(landing).toMatch(/aria-label="Acesso ao piloto no celular"[\s\S]*?lg:hidden/);
  });

  it("oferece navegação pública compartilhada com menu acessível", () => {
    const shell = read("src/components/public/PublicPageShell.tsx");
    expect(shell).toMatch(
      /<nav[^>]*aria-label="Navegação pública"[^>]*className="hidden[^"]*md:flex"/,
    );
    expect(shell).toContain('className="relative md:hidden"');
    expect(shell).toContain("aria-expanded={menuOpen}");
    expect(shell).toContain('aria-controls="public-mobile-navigation"');
    expect(shell).toContain("hidden={!menuOpen}");
    expect(shell).toContain('event.key === "Escape"');
    expect(shell).toContain("triggerRef.current?.focus()");
    expect(shell).toContain("to={to}");
    for (const route of ["/precos", "/ajuda", "/demo", "/piloto"]) {
      expect(shell).toContain(route);
    }
  });
});
