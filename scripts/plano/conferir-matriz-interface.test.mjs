import test from "node:test";
import assert from "node:assert/strict";
import { conferir, lerCsv, colunas, conferirPertinencia } from "./conferir-matriz-interface.mjs";

function matriz(alteracoes = {}) {
  const r = { id:"FE-01-01", requisito:"Requisito", motor:"frontend", prioridade:"MUST", portao:"G-WEB-1", estado:"LOCAL_VERIFIED", nivel_ci:"", sha:"", evidencia:"teste local", data:"", teste:"teste", persona:"todos", ambiente:"local", resultado_esperado:"resultado", bloqueio:"", ...alteracoes };
  const q = s => '"' + s.replaceAll('"','""') + '"';
  return colunas.join(",") + "\n" + colunas.map(c => q(r[c])).join(",");
}
test("aceita evidência local sem contar como CI", () => {
  const r = conferir(matriz());
  assert.deepEqual(r.erros, []);
  assert.equal(r.porPortao.get("G-WEB-1").verificados, 0);
});
for (const [nome, alteracoes] of [
  ["CI sem SHA", {estado:"CI_VERIFIED", nivel_ci:"branch"}],
  ["CI sem execução", {estado:"CI_VERIFIED", nivel_ci:"branch", sha:"a".repeat(40)}],
  ["local promovido", {nivel_ci:"branch"}],
  ["portão desconhecido", {portao:"G-FAKE"}],
  ["data impossível", {data:"2026-02-30"}],
  ["PASS sem revisão", {estado:"PASS", data:"2026-12-01"}],
  ["prioridade inválida", {prioridade:"HIGH"}],
]) test(nome, () => assert.ok(conferir(matriz(alteracoes)).erros.length));
test("rejeita cabeçalho incompleto e CSV truncado", () => {
  assert.ok(conferir("id\n1").erros.length);
  assert.throws(() => lerCsv('a,"b'));
});
test("preserva campos CSV com vírgulas e aspas", () => {
  assert.deepEqual(lerCsv('"a,b","c""d"'), [["a,b",'c"d']]);
});

test("port�o precisa corresponder ao grupo sem aprovar o port�o", () => {
  assert.ok(conferirPertinencia({id:"FE-12-03",portao:"G-WEB-1"}));
  assert.equal(conferirPertinencia({id:"FE-12-03",portao:"G-WEB-2"}),null);
  assert.ok(conferir(matriz({id:"FE-12-03",portao:"G-WEB-2"})).erros.length);
});
