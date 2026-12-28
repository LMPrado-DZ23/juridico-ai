import { nomeEtapaCi } from "./evidencia-ci.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { gerar, serializar, lerCsv, verificar, reconciliar, verificarComCi, resumoMust, nomeTesteCi, interpretarArgumentos, criarConsultaCi } from "./gerar-matriz-produto.mjs";

const plano = readFileSync(new URL("../../docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md", import.meta.url), "utf8");
const linhas = gerar(plano);
const alterar = (campo, valor) => linhas.map((r, i) => i ? r : { ...r, [campo]: valor });

test("expande sufixos e portões sem duplicar dependências", () => {
  const portoes = id => linhas.filter(r => r.id === id).map(r => r.portao);
  assert.deepEqual(portoes("RQ-13"), ["G-WEB-3", "G-NUVEM"]);
  assert.deepEqual(portoes("RQ-13b"), ["G-MOB"]);
  assert.deepEqual(portoes("RQ-120b"), ["G-AREA"]);
  assert.equal(portoes("NF-13").length, 17);
  assert.ok(!portoes("NF-13").includes("POS_PILOTO"));
  assert.equal(new Set(linhas.map(r => r.id)).size, linhas.length - linhas.filter((r, i) => linhas.findIndex(x => x.id === r.id) !== i).length);
  assert.equal(linhas.find(r => r.id === "ADV-13a").motor, "M10");
  assert.equal(linhas.find(r => r.id === "NF-15").motor, "M15");
});

test("CSV preserva campos com aspas, vírgulas e quebras", () => {
  const entrada = alterar("evidencia", 'linha "um", dois\ntrês');
  assert.deepEqual(lerCsv(serializar(entrada)), entrada);
  assert.throws(() => lerCsv('"id","id"\n'));
  assert.throws(() => lerCsv(serializar(linhas) + '"aberto'));
});

test("verificação detecta ausências, excedentes e duplicatas", () => {
  assert.deepEqual(verificar(linhas, linhas), []);
  assert.ok(verificar(linhas, linhas.slice(1)).some(e => e.startsWith("Ausente")));
  assert.ok(verificar(linhas, [...linhas, linhas[0]]).some(e => e.startsWith("Duplicada")));
  assert.ok(verificar(linhas, [...linhas, { ...linhas[0], id: "RQ-999" }]).some(e => e.startsWith("Excedente")));
});

test("mudanças de contrato e promoção sem prova falham", () => {
  for (const [campo, valor] of Object.entries({ requisito: "alterado", prioridade: "SHOULD", motor: "M99", criterio_aceite: "outro", origem_plano: "outro", persona: "outro" })) {
    assert.ok(verificar(linhas, alterar(campo, valor)).some(e => e.startsWith("Contrato alterado")), campo);
  }
  assert.ok(verificar(linhas, alterar("estado", "CI_VERIFIED")).some(e => e.startsWith("Prova incompleta")));
});

test("reconciliação mantém prova compatível e descarta prova de contrato alterado", () => {
  const antiga = { ...linhas[0], estado: "CI_VERIFIED", nivel_ci: "branch", sha: "a".repeat(40), evidencia: "execução sintética de teste", data: "2026-12-28" };
  assert.deepEqual(reconciliar(linhas, [antiga])[0], antiga);
  assert.deepEqual(reconciliar(linhas, [{ ...antiga, criterio_aceite: "outro" }])[0], linhas[0]);
  assert.throws(() => reconciliar(linhas, [antiga, antiga]));
});

test("matriz gerada faz ida e volta sem acessar CSV", () => {
  assert.deepEqual(verificar(linhas, lerCsv(serializar(linhas))), []);
});

function ambiente(t) {
  const base = mkdtempSync(join(tmpdir(), "matriz-produto-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  return { base, gravar(doc, meta = {}) {
    const bytes = JSON.stringify(doc);
    writeFileSync(join(base, "prova.json"), bytes);
    return JSON.stringify({ referencia: "prova.json", sha256: createHash("sha256").update(bytes).digest("hex"), ...meta });
  } };
}

test("PASS exige revisão local existente, íntegra e vinculada", t => {
  const { base, gravar } = ambiente(t);
  const r = { ...linhas[0], estado: "PASS", sha: "a".repeat(40), data: "2026-12-28" };
  const doc = { id: r.id, portao: r.portao, sha: r.sha, data: r.data, revisor: "revisor de teste", resultado: "aprovado" };
  r.evidencia = gravar(doc, { revisor: doc.revisor, resultado: doc.resultado });
  const erros = () => verificar([linhas[0]], [r], { base });
  assert.deepEqual(erros(), []);
  writeFileSync(join(base, "prova.json"), "{}");
  assert.ok(erros().length);
  r.evidencia = JSON.stringify({ revisor: doc.revisor, referencia: "inexistente", resultado: "aprovado" });
  assert.ok(erros().length);
  r.evidencia = gravar({ ...doc, sha: "b".repeat(40) }, { revisor: doc.revisor, resultado: "aprovado" });
  assert.ok(erros().length);
});

test("CI exige consulta de run, job e step e falha sem acesso", async () => {
  const sha = "a".repeat(40);
  const prova = { run: "https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/123", job: "456", teste: nomeTesteCi(linhas[0]), resultado: "success", branch: "fase/web" };
  const r = { ...linhas[0], estado: "CI_VERIFIED", nivel_ci: "branch", sha, data: "2026-12-28", evidencia: JSON.stringify(prova) };
  const run = { id: 123, repository: { full_name: "LMPrado-DZ23/juridico-ai" }, head_sha: sha, head_branch: "fase/web", status: "completed", conclusion: "success" };
  const job = { id: 456, run_id: 123, head_sha: sha, status: "completed", conclusion: "success", steps: [{ name: nomeEtapaCi({ ...linhas[0], teste: nomeTesteCi(linhas[0]) }), status: "completed", conclusion: "success" }] };
  const consultar = async caminho => caminho.includes("/runs/") ? run : job;
  const verificarAncestralidade = async (s, b) => s === sha && b === "fase/web";
  assert.deepEqual(await verificarComCi([linhas[0]], [r], { consultar, verificarAncestralidade }), []);
  assert.ok((await verificarComCi([linhas[0]], [r], { verificarAncestralidade })).length);
  job.steps[0].conclusion = "failure";
  assert.ok((await verificarComCi([linhas[0]], [r], { consultar, verificarAncestralidade })).length);
  job.steps[0].conclusion = "success";
  run.head_sha = "b".repeat(40);
  assert.ok((await verificarComCi([linhas[0]], [r], { consultar, verificarAncestralidade })).length);
  assert.ok((await verificarComCi([linhas[0]], [r], { verificarAncestralidade, consultar: async () => { throw Error("offline"); } })).length);
});

test("exceção RQ-53 exige decisão documentada sem registro e altera denominador", t => {
  const { base, gravar } = ambiente(t);
  const original = linhas.find(r => r.id === "RQ-53");
  const r = { ...original, estado: "NAO_APLICAVEL", data: "2026-12-28" };
  const doc = { id: r.id, portao: r.portao, data: r.data, responsavel: "responsável de teste", justificativa: "Decisão G3 de teste", registro_g3: "ausente", opcao_oculta: true, contas: { ChatGPT: "sem_registro", Claude: "sem_registro" } };
  r.evidencia = gravar(doc);
  assert.deepEqual(verificar([original], [r], { base }), []);
  assert.equal(resumoMust([original], [r], { base }).atual, 0);
  assert.equal(resumoMust([original], [r], { base }).anterior, 1);
  assert.equal(resumoMust([original], [r], { base }).naoAplicaveis.length, 1);
  for (const alteracao of [{ registro_g3: "registrado" }, { contas: { ChatGPT: "registrado", Claude: "sem_registro" } }, { opcao_oculta: false }, { justificativa: "" }]) {
    r.evidencia = gravar({ ...doc, ...alteracao });
    assert.ok(verificar([original], [r], { base }).length);
    assert.equal(resumoMust([original], [r], { base }).atual, 1);
  }
  const outro = { ...r, id: "RQ-53b", evidencia: gravar({ ...doc, id: "RQ-53b" }) };
  assert.ok(verificar([{ ...original, id: outro.id }], [outro], { base }).length);
});

test("relatório identifica inclusão e remoção de MUST por portão", () => {
  const novo = { ...linhas[0], id: "RQ-999", prioridade: "MUST" };
  const antigo = { ...linhas[0], prioridade: "MUST" };
  const resumo = resumoMust([antigo], [novo]);
  assert.equal(resumo.removidos.length, 1);
  assert.equal(resumo.incluidos.length, 1);
});

test("CLI aceita check e alias sem permitir escrita combinada", () => {
  assert.equal(interpretarArgumentos(["--check"]), "--check");
  assert.equal(interpretarArgumentos(["--check-ci"]), "--check");
  assert.equal(interpretarArgumentos(["--check", "--check-ci"]), "--check");
  assert.throws(() => interpretarArgumentos(["--write", "--check-ci"]));
});

test("CI rejeita step de outra linha", async () => {
  const sha = "a".repeat(40);
  const r = { ...linhas[0], estado: "CI_VERIFIED", nivel_ci: "branch", sha, data: "2026-12-28",
    evidencia: JSON.stringify({ run: "https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/123",
      job: "456", teste: nomeTesteCi(linhas[1]), resultado: "success", branch: "fase/web" }) };
  const run = { id: 123, repository: { full_name: "LMPrado-DZ23/juridico-ai" }, head_sha: sha, head_branch: "fase/web", status: "completed", conclusion: "success" };
  const job = { id: 456, run_id: 123, head_sha: sha, status: "completed", conclusion: "success",
    steps: [{ name: nomeEtapaCi({ ...linhas[1], teste: nomeTesteCi(linhas[1]) }), status: "completed", conclusion: "success" }] };
  const consultar = async caminho => caminho.includes("/runs/") ? run : job;
  assert.ok((await verificarComCi([linhas[0]], [r], { consultar, verificarAncestralidade: async () => true })).length);
});

test("check cria consulta somente quando existe CI_VERIFIED", () => {
  let chamadas = 0;
  const consulta = async () => ({});
  const criarCliente = token => {
    chamadas++;
    assert.equal(token, "token sintético");
    return consulta;
  };
  const opcoes = { token: "token sintético", criarCliente };
  assert.equal(criarConsultaCi(linhas, opcoes), undefined);
  assert.equal(chamadas, 0);
  assert.equal(criarConsultaCi([{ ...linhas[0], estado: "CI_VERIFIED" }], opcoes), consulta);
  assert.equal(chamadas, 1);
  assert.throws(() => criarConsultaCi([{ estado: "CI_VERIFIED" }], { token: "" }));
});
