import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const origin = "https://dz23juridico.com.br";

describe("W1 SEO pÃºblico", () => {
  it("publica apenas URLs canÃ´nicas e pÃºblicas no sitemap", () => {
    const xml = read("public/sitemap.xml");
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!));
    expect(urls.length).toBeGreaterThan(0);
    expect(new Set(urls.map(String)).size).toBe(urls.length);
    expect(urls.every((url) => url.origin === origin)).toBe(true);
    expect(urls.map((url) => url.pathname)).toEqual([
      "/",
      "/areas-juridicas",
      "/precos",
      "/ajuda",
      "/demo",
      "/piloto",
      "/privacidade",
      "/termos",
    ]);
    expect(read("src/routes/precos.tsx")).toContain(`${origin}/precos`);
    const legacy = read("src/routes/planos.tsx");
    expect(legacy).toContain('rel: "canonical", href: `${SITE_URL}/precos`');
    expect(legacy).toContain('property: "og:url", content: `${SITE_URL}/precos`');
    expect(read("src/components/public/PublicPageShell.tsx")).toContain('["/precos", "Preços"]');
  });

  it("bloqueia rastreamento de Ã¡reas privadas e declara o sitemap correto", () => {
    const robots = read("public/robots.txt");
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
    const privateDirectories = readdirSync(resolve(process.cwd(), "src/routes"), {
      withFileTypes: true,
    })
      .filter((entry) => entry.isDirectory() && entry.name !== "auth")
      .map((entry) => entry.name);
    for (const name of [
      ...privateDirectories,
      "auth",
      "dashboard",
      "minha-empresa",
      "perfil",
      "aprovacoes",
      "debate",
    ]) {
      expect(robots.split(/\r?\n/), name).toContain(`Disallow: /${name}`);
    }
  });

  it("mantÃ©m noindex explÃ­cito nas entradas privadas jÃ¡ instrumentadas", () => {
    for (const path of [
      "src/routes/auth/route.tsx",
      "src/routes/configuracoes/index.tsx",
      "src/routes/auditoria/index.tsx",
      "src/routes/aprovacoes.tsx",
      "src/routes/debate.tsx",
    ]) {
      expect(read(path), path).toContain('name: "robots", content: "noindex, nofollow"');
    }
  });
});
