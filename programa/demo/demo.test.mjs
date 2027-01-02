import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(here, file), "utf8");

test("a demonstração identifica os dados inventados", () => {
  const html = read("index.html");
  const renderer = read("renderer.js");
  assert.match(html, /Demonstração com dados inventados/i);
  assert.match(renderer, /Demonstração com dados inventados/i);
  assert.match(renderer, /nenhuma informação é gravada, enviada ou analisada por IA/i);
});

test("a casca contempla início, casos, Sofia, configurações e busca", () => {
  const renderer = read("renderer.js");
  for (const label of ["Olá, Marina", "Casos", "Sofia", "Configurações"]) {
    assert.ok(renderer.includes(label), "Rótulo ausente: " + label);
  }
  for (const hook of ["nav-item", "composer", "textarea", "tab", "search-button"]) {
    assert.ok(renderer.includes(hook), "Elemento ausente: " + hook);
  }
  assert.match(renderer, /keydown/);
});

test("a demonstração não chama rede, IA, telemetria ou armazenamento", () => {
  const source = ["main.js", "index.html", "renderer.js", "styles.css", "package.json"].map(read).join("\n");
  for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket", "sendBeacon", "localStorage", "sessionStorage", "net.request", "shell.openExternal"]) {
    assert.equal(source.includes(forbidden), false, "API proibida encontrada: " + forbidden);
  }
  assert.doesNotMatch(source, /https?:\/\/(?!(?:servidor-do-escritorio|servidor\.seu-escritorio)\.example)/i);
});
