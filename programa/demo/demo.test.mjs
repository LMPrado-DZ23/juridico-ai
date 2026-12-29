import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(here, file), "utf8");

test("a demonstração declara fronteira de dados inventados", () => {
  const html = read("PREVIA_APP.html");
  const renderer = read("main.js");
  assert.match(html, /Demonstração com dados inventados/);
  assert.match(renderer, /PREVIA_APP\.html/);
});

test("a demonstração empacota a prévia oficial inteira", () => {
  const html = read("PREVIA_APP.html");
  assert.match(html, /<title>DZ23 Jurídico\.IA: prévia do programa/);
  assert.match(html, /data-go=/);
  assert.match(html, /data-act=/);
  assert.match(html, /const R=/);
  assert.match(html, /const NAV=/);
});

test("a lista oficial contém 217 endereços", () => {
  const list = fs.readFileSync(path.join(here, "../../docs/plano/telas/LISTA_DE_TELAS.csv"), "utf8");
  assert.equal(list.trim().split(/\r?\n/).length - 1, 217);
});

test("a demonstração não chama rede, IA, telemetria ou armazenamento", () => {
  const source = ["main.js", "PREVIA_APP.html", "package.json"].map(read).join("\n");
  for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket", "navigator.sendBeacon", "localStorage", "sessionStorage"]) {
    assert.equal(source.includes(forbidden), false, `API proibida encontrada: ${forbidden}`);
  }
  assert.equal(/https?:\/\/(?!\s|servidor\.seu-escritorio\.example|servidor-do-escritorio\.exemplo)/i.test(source), false, "a demonstração não pode abrir endereço de rede");
});
