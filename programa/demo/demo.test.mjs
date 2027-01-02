import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(here, file), "utf8");

test("folhas fictícias compartilham trechos e identificações para o painel", async () => {
  const { default: pages } = await import("./demo-pages.js");
  for (const n of [1,12,23,29,38,41,57,103,124,391]) {
    assert.equal(pages[n].length, 3);
    assert.ok(pages[n].every(text => typeof text === "string" && text.length > 0));
  }
  assert.match(pages[23][2], /10\/11\/2025/);
  assert.match(read("index.html"), /src="demo-pages.js"/);
});

test("casca inclui contratos de foco, formulário e origem", () => {
  const renderer = read("renderer.js");
  for (const marker of ['aria-current="page"', 'close-document', 'documentReturn',
    'state.mode=e.target.value', 'state.server=e.target.value', '<h1 class="sr-heading">Sofia</h1>']) {
    assert.ok(renderer.includes(marker), marker);
  }
});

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
  const withoutExamplePlaceholder = source.replaceAll("https://servidor.seu-escritorio.example", "");
  assert.doesNotMatch(withoutExamplePlaceholder, /https?:\/\/(?!servidor-do-escritorio\.exemplo)/i);
});
