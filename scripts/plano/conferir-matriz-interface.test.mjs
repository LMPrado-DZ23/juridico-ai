import test from "node:test";

import assert from "node:assert/strict";

import { conferir, lerCsv, colunas, conferirPertinencia } from "./conferir-matriz-interface.mjs";



function matriz(alteracoes = {}) {

  const r = { id:"FE-01-01", requisito:"Requisito", motor:"frontend", prioridade:"MUST", portao:"G-WEB-1", estado:"LOCAL_VERIFIED", nivel_ci:"", sha:"", evidencia:"teste local", data:"", teste:"teste", persona:"todos", ambiente:"local", resultado_esperado:"resultado", bloqueio:"", ...alteracoes };

  const q = s => '"' + s.replaceAll('"','""') + '"';

  return colunas.join(",") + "\n" + colunas.map(c => q(r[c])).join(",");

}

test("aceita evidÃªncia local sem contar como CI", () => {

  const r = conferir(matriz());

  assert.deepEqual(r.erros, []);

  assert.equal(r.porPortao.get("G-WEB-1").verificados, 0);

});

for (const [nome, alteracoes] of [

  ["CI sem SHA", {estado:"CI_VERIFIED", nivel_ci:"branch"}],

  ["CI sem execuÃ§Ã£o", {estado:"CI_VERIFIED", nivel_ci:"branch", sha:"a".repeat(40)}],

  ["local promovido", {nivel_ci:"branch"}],

  ["portÃ£o desconhecido", {portao:"G-FAKE"}],

  ["data impossÃ­vel", {data:"2026-02-30"}],

  ["PASS sem revisÃ£o", {estado:"PASS", data:"2026-12-01"}],

  ["prioridade invÃ¡lida", {prioridade:"HIGH"}],

]) test(nome, () => assert.ok(conferir(matriz(alteracoes)).erros.length));

test("rejeita cabeÃ§alho incompleto e CSV truncado", () => {

  assert.ok(conferir("id\n1").erros.length);

  assert.throws(() => lerCsv('a,"b'));

});

test("preserva campos CSV com vÃ­rgulas e aspas", () => {

  assert.deepEqual(lerCsv('"a,b","c""d"'), [["a,b",'c"d']]);

});



test("portão precisa corresponder ao grupo sem aprovar o portão", () => {

  assert.ok(conferirPertinencia({id:"FE-12-03",portao:"G-WEB-1"}));

  assert.equal(conferirPertinencia({id:"FE-12-03",portao:"G-WEB-2"}),null);

  assert.ok(conferir(matriz({id:"FE-12-03",portao:"G-WEB-2"})).erros.length);

});


test("PASS manual exige documento integro ligado a linha", async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createHash } = await import("node:crypto");
  const base = mkdtempSync(join(tmpdir(), "dz23-matriz-"));
  try {
    const doc = { id:"FE-01-01", portao:"G-WEB-1", sha:"a".repeat(40),
      data:"2026-12-01", revisor:"revisor de teste", resultado:"aprovado" };
    const bytes = JSON.stringify(doc);
    writeFileSync(join(base, "revisao.json"), bytes);
    const evidencia = JSON.stringify({ revisor:doc.revisor, referencia:"revisao.json",
      sha256:createHash("sha256").update(bytes).digest("hex"), resultado:"aprovado" });
    const linha = { estado:"PASS", sha:doc.sha, data:doc.data, evidencia };
    assert.deepEqual(conferir(matriz(linha), { base }).erros, []);
    assert.ok(conferir(matriz({ ...linha, id:"FE-01-02" }), { base }).erros.length);
    writeFileSync(join(base, "revisao.json"), "{}");
    assert.ok(conferir(matriz(linha), { base }).erros.length);
  } finally { rmSync(base, { recursive:true, force:true }); }
});
