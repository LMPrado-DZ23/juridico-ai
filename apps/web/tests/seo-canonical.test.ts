import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_SITE_ORIGIN } from "../src/lib/public-contact";
import { indexablePublicPaths, isIndexablePublicRoute } from "../src/lib/public-route";
import { applyRobotsHeader } from "../src/lib/seo-policy";
import { helpSearchHead } from "../src/lib/help-search-route";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("SEO público W-1", () => {
  it("lista somente páginas finais indexáveis na origem canônica", () => {
    const urls = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => new URL(match[1]!),
    );
    expect(urls.map((url) => url.pathname).sort()).toEqual([...indexablePublicPaths].sort());
    expect(new Set(urls.map((url) => url.href)).size).toBe(urls.length);
    for (const url of urls) {
      expect(url.origin).toBe(PUBLIC_SITE_ORIGIN);
      const file = url.pathname === "/" ? "index" : url.pathname.slice(1);
      expect(existsSync(resolve(process.cwd(), "src/routes", file + ".tsx"))).toBe(true);
    }
    expect(urls.some((url) => url.pathname === "/planos")).toBe(false);
    expect(read("src/routes/planos.tsx")).toContain(
      'redirect({ to: "/precos", replace: true, statusCode: 301 })',
    );
    expect(read("src/routes/termos.tsx")).toContain('to="/precos"');
  });

  it("permite rastreamento e aponta para o sitemap canônico", () => {
    const robots = read("public/robots.txt");
    expect(robots).not.toMatch(/^Disallow:/im);
    expect(robots).toContain(`Sitemap: ${PUBLIC_SITE_ORIGIN}/sitemap.xml`);
    const root = read("src/routes/__root.tsx");
    expect(root).toContain("url: PUBLIC_SITE_ORIGIN");
    expect(root).not.toContain("www.dz23juridico.com.br");
    for (const path of indexablePublicPaths) {
      const file = path === "/" ? "index" : path.slice(1);
      const route = read(`src/routes/${file}.tsx`);
      if (path === "/ajuda") {
        expect(route).toContain("helpSearchHead(match.search.q !== undefined)");
        for (const hasQuery of [false, true]) {
          const head = helpSearchHead(hasQuery);
          expect(head.links).toContainEqual({
            rel: "canonical",
            href: `${PUBLIC_SITE_ORIGIN}/ajuda`,
          });
          expect(head.meta).toContainEqual({
            property: "og:url",
            content: `${PUBLIC_SITE_ORIGIN}/ajuda`,
          });
        }
        continue;
      }
      expect(route).toContain('rel: "canonical"');
      expect(route).toContain("og:url");
    }
  });

  it("marca respostas privadas e erros com noindex preservando status e corpo", async () => {
    for (const path of [
      "/auth/login",
      "/auth/register",
      "/processos",
      "/configuracoes",
      "/desconhecida",
      "/planos",
    ]) {
      expect(isIndexablePublicRoute(path)).toBe(false);
      const response = applyRobotsHeader(
        new Request(PUBLIC_SITE_ORIGIN + path),
        new Response("conteúdo", { status: 200 }),
      );
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(response.headers.get("Cache-Control")).toBe("no-store, private");
      expect(await response.text()).toBe("conteúdo");
    }
    const error = applyRobotsHeader(
      new Request(PUBLIC_SITE_ORIGIN + "/"),
      new Response("erro", { status: 404 }),
    );
    expect(error.status).toBe(404);
    expect(error.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    const publicResponse = applyRobotsHeader(
      new Request(PUBLIC_SITE_ORIGIN + "/precos"),
      new Response("ok"),
    );
    expect(publicResponse.headers.has("X-Robots-Tag")).toBe(false);
    expect(read("src/routes/__root.tsx")).toContain(
      '<meta name="robots" content="noindex, nofollow" />',
    );
    expect(read("src/lib/error-page.ts")).toContain(
      '<meta name="robots" content="noindex, nofollow">',
    );
  });
  it("bloqueia indexação e cache de operações de escrita em páginas públicas", () => {
    for (const method of ["POST", "PUT", "DELETE"]) {
      const response = applyRobotsHeader(
        new Request(PUBLIC_SITE_ORIGIN + "/precos", { method }),
        new Response("resposta", { status: 200 }),
      );
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(response.headers.get("Cache-Control")).toBe("no-store, private");
    }
  });
});
