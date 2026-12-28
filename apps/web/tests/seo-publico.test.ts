import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
import assert from "node:assert/strict";

const web = process.cwd();
const read = (path: string) => readFileSync(resolve(web, path), "utf8");
const origin = "https://www.dz23juridico.com.br";
const pages = [
  ["/", "index.tsx"],
  ["/planos", "planos.tsx"],
  ["/privacidade", "privacidade.tsx"],
  ["/termos", "termos.tsx"],
  ["/areas-juridicas", "areas-juridicas.tsx"],
  ["/ajuda", "ajuda.tsx"],
];

test("sitemap contém somente as páginas públicas com canônica correspondente", () => {
  const urls = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(urls.sort(), pages.map(([path]) => origin + path).sort());
  for (const [path, file] of pages) {
    const source = read("src/routes/" + file);
    assert.ok(source.includes('rel: "canonical"'), file);
    const canonical = source.match(/href:\s*`\$\{(?:SITE_URL|siteUrl)\}([^`]*)`/);
    assert.equal(canonical?.[1], path, file);
    assert.ok(source.includes('name: "description"'), file);
    assert.ok(source.includes("title:"), file);
    assert.ok(source.includes('property: "og:title"'), file);
  }
});

test("robots permite rastrear noindex e declara sitemap", () => {
  const robots = read("public/robots.txt");
  assert.doesNotMatch(robots, /^\s*Disallow\s*:/im);
  assert.match(robots, /^Allow: \/$/m);
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
});

test("rotas de autenticação declaram noindex", () => {
  for (const file of readdirSync(resolve(web, "src/routes/auth"))) {
    if (!file.endsWith(".tsx")) continue;
    const source = read("src/routes/auth/" + file);
    assert.match(source, /noindex, nofollow/, file);
  }
});
