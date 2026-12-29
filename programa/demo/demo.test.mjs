import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(here, file), "utf8");

test("a demonstração declara fronteira de dados inventados", () => {
  const html = read("index.html");
  const renderer = read("renderer.js");
  assert.match(html, /Demonstração com dados inventados/);
  assert.match(renderer, /Demonstração com dados inventados/);
  assert.match(renderer, /Sem servidor e sem internet/);
  assert.match(renderer, /nenhuma informação é gravada, enviada ou analisada por IA/);
});

test("a demonstração mantém as cinco telas AP-19a e a busca por Ctrl-K", () => {
  const renderer = read("renderer.js");
  for (const label of ["Sofia", "Casos", "Novo caso", "Primeiro uso", "Servidor do escritório"]) assert.match(renderer, new RegExp(label));
  assert.match(renderer, /event\.key\.toLowerCase\(\)==="k"/);
});

test("o catálogo demo contém os 210 endereços oficiais", () => {
  const catalog = read("route-catalog.js");
  assert.match(catalog, /window\.DZ23_ROUTE_CATALOG/);
  assert.equal((catalog.match(/"id":/g) || []).length, 210);
});

test("a demonstração não chama rede, IA, telemetria ou armazenamento", () => {
  const source = ["main.js", "index.html", "renderer.js", "styles.css", "package.json"].map(read).join("\n");
  for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket", "navigator.sendBeacon", "localStorage", "sessionStorage"]) {
    assert.equal(source.includes(forbidden), false, `API proibida encontrada: ${forbidden}`);
  }
  assert.equal(/https?:\/\/(?!servidor-do-escritorio\.exemplo)/i.test(source), false, "a demonstração não pode abrir endereço de rede");
});
