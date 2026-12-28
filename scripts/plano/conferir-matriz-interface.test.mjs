import test from "node:test";
import { referenciaInterface } from "./must-anteriores.mjs";
import { readFileSync } from "node:fs";

import assert from "node:assert/strict";

import { conferir, lerCsv, colunas, conferirPertinencia } from "./conferir-matriz-interface.mjs";



function matriz(alteracoes = {}) {

  const [cab, ...linhas] = lerCsv(readFileSync("docs/frontend/ACEITE.csv", "utf8"));
  const atuais = linhas.map(v => Object.fromEntries(cab.map((c,i) => [c,v[i]])));
  const referencia = atuais.find(r => r.id === "FE-01-01");
  const r = { ...referencia, estado:"LOCAL_VERIFIED", nivel_ci:"", sha:"", evidencia:"teste local", data:"", bloqueio:"", ...alteracoes };

  const q = s => '"' + s.replaceAll('"','""') + '"';

  return [colunas.join(","), ...atuais.filter(a => a.id !== r.id).map(a => colunas.map(c => q(({...a, estado:"NAO_VERIFICADO", nivel_ci:"", sha:"", evidencia:"", data:"", bloqueio:""} )[c] ?? "")).join(",")), colunas.map(c => q(r[c])).join(",")].join("\n");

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



test("portão precisa corresponder ao grupo sem aprovar o portão", () => {

  assert.ok(conferirPertinencia({id:"FE-12-03",portao:"G-WEB-1"}));

  assert.equal(conferirPertinencia({id:"FE-12-03",portao:"G-WEB-2"}),null);

  assert.ok(conferir(matriz({id:"FE-12-03",portao:"G-WEB-2"})).erros.length);

});


test("PASS exige consulta autenticada mesmo com documento íntegro", async t => {
  const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createHash } = await import("node:crypto");
  const { verificarManuais } = await import("./conferir-matriz-interface.mjs");
  const { marcadorRevisao, hashContrato } = await import("./revisao-manual-autenticada.mjs");
  const base = mkdtempSync(join(tmpdir(), "dz23-matriz-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const contrato = referenciaInterface().find(r => r.id === "FE-01-01");
  const doc = { ...contrato, contratoSha256: hashContrato(contrato), sha: "a".repeat(40),
    data: "2026-12-01", revisor: "LMPrado-DZ23", resultado: "aprovado" };
  const bytes = JSON.stringify(doc);
  writeFileSync(join(base, "revisao.json"), bytes);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const evidencia = JSON.stringify({ revisor: doc.revisor, referencia: "revisao.json",
    sha256, resultado: "aprovado", pr: 12, revisao: 34 });
  const linha = { estado: "PASS", sha: doc.sha, data: doc.data, evidencia };
  const texto = matriz(linha);
  assert.ok(conferir(texto, { base }).erros.length);
  assert.ok(conferir(texto, { base, revisoesAutenticadas: new Set(["forjada"]) }).erros.length);
  await assert.rejects(verificarManuais(texto, { base }));
  await assert.rejects(verificarManuais(texto, { base, consultar: async () => { throw Error("offline"); } }));
  const owner = { login: doc.revisor, id: 7, type: "User" };
  const repo = { full_name: "LMPrado-DZ23/juridico-ai", owner };
  const pr = { number: 12, base: { repo }, head: { repo, sha: doc.sha } };
  const review = { id: 34, user: owner, state: "APPROVED", commit_id: doc.sha,
    submitted_at: doc.data + "T12:00:00Z", body: marcadorRevisao(doc, sha256) };
  const consultar = async caminho => caminho.includes("/reviews?") ? [review]
    : caminho.endsWith("/reviews/34") ? review : caminho.endsWith("/pulls/12") ? pr : repo;
  const revisoesAutenticadas = await verificarManuais(texto, { base, consultar });
  assert.deepEqual(conferir(texto, { base, revisoesAutenticadas }).erros, []);
  assert.equal(conferir(texto, { base, revisoesAutenticadas }).porPortao.get("G-WEB-1").verificados, 1);
  assert.ok(conferir(matriz({ ...linha, resultado_esperado: "alterado" }), { base, revisoesAutenticadas }).erros.length);
  assert.ok(conferir(texto, { base, revisoesAutenticadas: new Set(["forjada"]) }).erros.length);
  await assert.rejects(verificarManuais(matriz({ ...linha, resultado_esperado: "alterado" }), { base, consultar }));
  review.body = marcadorRevisao(doc, "b".repeat(64));
  await assert.rejects(verificarManuais(texto, { base, consultar }));
  review.body = marcadorRevisao(doc, sha256);
  review.user = { ...owner, id: 8 };
  await assert.rejects(verificarManuais(texto, { base, consultar }));
  review.user = owner;
  writeFileSync(join(base, "revisao.json"), "{}");
  await assert.rejects(verificarManuais(texto, { base, consultar }));
});

test("recusa identificador inventado e alteração de contrato sem aprovação", () => {
  assert.ok(conferir(matriz({id:"FE-01-999"})).erros.length);
  assert.ok(conferir(matriz({motor:"financeiro"})).erros.length);
  assert.ok(conferir(matriz({requisito:"Requisito inventado"})).erros.length);
});

test("contrato histórico não obrigatório também não desaparece silenciosamente", async () => {
  const { conferirContratosInterface } = await import("./must-anteriores.mjs");
  const antes = [{ id:"FE-01-02", prioridade:"SHOULD", requisito:"Original", portao:"G-WEB-1" }];
  assert.deepEqual(conferirContratosInterface([], new Set(), antes), ["FE-01-02"]);
});
