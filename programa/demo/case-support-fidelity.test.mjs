import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = vm.createContext({ window: {} });
vm.runInContext(readFileSync(new URL("./case-support-fidelity.js", import.meta.url), "utf8"), context);
const view = context.window.DZCaseSupportFidelity;
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const h = {
  esc,
  title: (title, sub) => `<h1>${esc(title)}</h1><p>${esc(sub)}</p>`,
  box: (title, content) => `<section><h2>${esc(title)}</h2>${content}</section>`,
  table: (heads, rows) => `<table>${[heads, ...rows].map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</table>`,
  go: (route, label) => `<button data-route="${esc(route)}">${esc(label)}</button>`
};

test("somente as cinco rotas da fatia são interceptadas", () => {
  assert.equal(view("caso/documentos", {}, h), null);
  for (const route of ["capa", "midia", "custodia", "memoria", "auxiliares"]) {
    assert.match(view(`caso/${route}`, {}, h), new RegExp(`data-support-view="caso/${route}"`));
  }
});

test("capa atualiza a fase compartilhada uma única vez", () => {
  const state = {};
  assert.match(view("caso/capa", state, h), /Mudar para instrução/);
  view.reduce(state, "fase");
  view.reduce(state, "fase");
  assert.equal(state.caseViews.fase, "Instrução");
  assert.doesNotMatch(view("caso/capa", state, h), /data-support-action="fase"/);
});

test("memória é escapada e exclusão respeita índices válidos", () => {
  const state = {caseViews: {fase: "Réplica", memoria: ["<script>", "Outra"], auxiliaresParados: []}};
  assert.match(view("caso/memoria", state, h), /&lt;script&gt;/);
  view.reduce(state, "memoria:9");
  view.reduce(state, "memoria:0");
  view.reduce(state, "memoria:0");
  assert.match(view("caso/memoria", state, h), /Nenhuma memória guardada/);
});

test("auxiliares param individualmente sem alterar trabalho concluído", () => {
  const state = {};
  for (const action of ["parar:0", "parar:1", "parar:1", "parar:99", "parar:-1"]) view.reduce(state, action);
  assert.equal(JSON.stringify(state.caseViews.auxiliaresParados), "[1]");
  const html = view("caso/auxiliares", state, h);
  assert.match(html, /Parado por você/);
  assert.match(html, /aria-label="Comparação das peças"/);
  assert.doesNotMatch(html, /data-support-action="parar:0"/);
});

test("mídia leva à custódia e preserva aviso de origem incompleta", () => {
  const state = {};
  assert.match(view("caso/midia", state, h), /data-route="caso\/custodia"/);
  assert.match(view("caso/midia", state, h), /02:05/);
  assert.match(view("caso/custodia", state, h), /Sem origem completa/);
});
