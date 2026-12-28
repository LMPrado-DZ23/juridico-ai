import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(file: string): string {
  return readFileSync(resolve(process.cwd(), file), "utf8");
}

describe("FE-04-15 landing pública responsiva", () => {
  it("mantém navegação desktop somente em telas largas", () => {
    const landing = read("src/components/public/PublicHeader.tsx");
    expect(read("src/routes/index.tsx")).toContain("<PublicHeader />");
    expect(landing).toMatch(
      /<nav[^>]*aria-label="Navegação principal"[^>]*className="hidden[^"]*xl:flex"/,
    );
    expect(landing).toMatch(/className="hidden[^"]*xl:flex"/);
    expect(landing).toMatch(/xl:hidden"\s+aria-label="Abrir menu"/);
    expect(landing).toContain('aria-label="Navegação principal móvel"');
    expect(landing).toContain("menu.current?.showModal()");
    expect(landing).toContain("menu.current?.close()");
    expect(read("src/routes/index.tsx")).toMatch(
      /aria-label="Acesso ao piloto no celular"[\s\S]*?lg:hidden/,
    );
  });

  it("oferece navegação pública compartilhada com menu acessível", () => {
    const shell = read("src/components/public/PublicPageShell.tsx");
    const header = read("src/components/public/PublicHeader.tsx");
    expect(shell).toContain("<PublicHeader />");
    expect(header).toContain('aria-label="Menu do site"');
    expect(header).toContain("menu.current?.showModal()");
    expect(header).toContain("desktopStart.current?.focus()");
    expect(header).toContain("to={to}");
    for (const route of [
      "/#plataforma",
      "/#como-funciona",
      "/#governanca",
      "/#areas-juridicas",
      "/precos",
      "/ajuda",
      "/piloto",
    ]) {
      expect(header).toContain(route);
    }
  });
});
