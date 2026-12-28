import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  verificarCi, verificarAncestralidadeGit, nomeEtapaCi, lerProvaCi,
  verificarPassManual, clienteGitHub, registroCiAutorizado
} from "./evidencia-ci.mjs";

const sha = "a".repeat(40);
const head = "b".repeat(40);
const produtor = "c".repeat(40);
const prova = {
  run: "https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/123",
  job: "456", teste: "Testes", resultado: "success", branch: "fase/web"
};
const linha = (extra = {}) => ({
  id: "FE-12-03", portao: "G-WEB-1", sha, teste: "Testes",
  data: "2026-12-28", evidencia: JSON.stringify(prova), ...extra
});
const yaml = "name: teste\nrun: npm test\n";
const fonte = "npm test\n";
const hash = texto => createHash("sha256").update(texto).digest("hex");
// Registro sintético exclusivo dos testes. Não autoriza evidência de produção.
const registro = [{
  id: "FE-12-03", portao: "G-WEB-1", teste: "Testes",
  workflowId: "10", workflowPath: ".github/workflows/test.yml", workflowSha256: hash(yaml),
  jobName: "validacao", sourcePath: "scripts/test.sh", sourceSha256: hash(fonte), command: "npm test"
}];
const arquivo = texto => ({ type: "file", encoding: "base64", content: Buffer.from(texto).toString("base64") });
function respostas() {
  return {
    run: { id: 123, repository: { full_name: "LMPrado-DZ23/juridico-ai" }, head_sha: sha,
      head_branch: "fase/web", workflow_id: 10, path: registro[0].workflowPath,
      event: "push", status: "completed", conclusion: "success" },
    job: { id: 456, run_id: 123, head_sha: sha, name: "validacao",
      status: "completed", conclusion: "success",
      steps: [{ name: nomeEtapaCi(linha()), status: "completed", conclusion: "success" }] },
    workflow: { id: 10, path: registro[0].workflowPath },
    yaml: arquivo(yaml), fonte: arquivo(fonte)
  };
}
function consultar(d) {
  return async caminho => {
    if (caminho.endsWith("/actions/runs/123")) return d.run;
    if (caminho.endsWith("/actions/jobs/456")) return d.job;
    if (caminho.endsWith("/actions/workflows/10")) return d.workflow;
    if (caminho.endsWith("/contents/" + registro[0].workflowPath + "?ref=" + sha)) return d.yaml;
    if (caminho.endsWith("/contents/" + registro[0].sourcePath + "?ref=" + sha)) return d.fonte;
    throw Error("Consulta inesperada");
  };
}
const verificar = (d, extra = {}) => verificarCi(linha(), {
  branchEsperada: "fase/web", registro, verificarAncestralidade: () => true,
  consultar: consultar(d), ...extra
});

test("confirma origem registrada e fontes fixadas", async () => {
  assert.equal(await verificar(respostas()), true);
});
test("registro de produção vazio falha fechado", async () => {
  assert.equal(registroCiAutorizado.length, 0);
  await assert.rejects(verificar(respostas(), { registro: undefined }), /registro CI/);
  await assert.rejects(verificar(respostas(), { registro: [...registro, ...registro] }), /registro CI/);
});
for (const [nome, alterar] of [
  ["repositório", d => d.run.repository.full_name = "outro/repo"],
  ["branch", d => d.run.head_branch = "fatia/outra"],
  ["SHA", d => d.run.head_sha = head],
  ["evento", d => d.run.event = "pull_request"],
  ["workflow ID", d => d.run.workflow_id = 99],
  ["workflow path do run", d => d.run.path = "outro.yml"],
  ["workflow path da API", d => d.workflow.path = "outro.yml"],
  ["job", d => d.job.name = "outro"],
  ["run do job", d => d.job.run_id = 99],
  ["SHA do job", d => d.job.head_sha = head],
  ["run falho", d => d.run.conclusion = "failure"],
  ["job pendente", d => d.job.status = "queued"],
  ["etapa ausente", d => d.job.steps = []],
  ["etapa falha", d => d.job.steps[0].conclusion = "failure"],
  ["etapa de outro ID", d => d.job.steps[0].name = "[FE-12-04] [G-WEB-1] Testes"],
  ["workflow adulterado", d => d.yaml = arquivo("outro")],
  ["fonte adulterada", d => d.fonte = arquivo("outro")],
  ["fonte ausente", d => d.fonte = null]
]) test("recusa " + nome, async () => {
  const d = respostas();
  alterar(d);
  await assert.rejects(verificar(d));
});
test("comando precisa constar na fonte registrada", async () => {
  await assert.rejects(verificar(respostas(), { registro: [{ ...registro[0], command: "npm outra" }] }));
});
test("ID, portão e teste precisam corresponder ao registro", async () => {
  for (const alteracao of [{ id: "RQ-1" }, { portao: "G-2" }, { teste: "Outro" }]) {
    const l = linha({ ...alteracao, evidencia: JSON.stringify({ ...prova, teste: alteracao.teste ?? prova.teste }) });
    await assert.rejects(verificarCi(l, { branchEsperada: "fase/web", registro }));
  }
});
test("ancestralidade recusada impede consulta", async () => {
  let consultou = false;
  await assert.rejects(verificar(respostas(), {
    verificarAncestralidade: () => false, consultar: () => { consultou = true; }
  }));
  assert.equal(consultou, false);
});
for (const extra of [{ data: "" }, { data: "2026-02-30" }, { sha: "abc" },
  { evidencia: "CI passou" }, { id: "" }, { portao: "" }, { teste: "Testes\nOutro" },
  { evidencia: JSON.stringify({ ...prova, job: "" }) },
  { evidencia: JSON.stringify({ ...prova, resultado: "failure" }) }
]) test("prova inválida " + JSON.stringify(extra), () => assert.throws(() => lerProvaCi(linha(extra))));

function gitSimulado({ atual = "fatia/pc-10-matriz", ancestralHead = true, ancestralProdutor = true,
  referencia = true } = {}) {
  return (...args) => {
    if (args[0] === "rev-parse") {
      if (args[2] === "HEAD^{commit}") return head;
      if (!referencia) throw Error("referência ausente");
      return produtor;
    }
    if (args[0] === "symbolic-ref") {
      if (atual === null) throw Error("destacado");
      return atual;
    }
    if (args[0] === "merge-base" && args[1] === "--is-ancestor" && args[2] === sha) {
      if ((args[3] === head && ancestralHead) || (args[3] === produtor && ancestralProdutor)) return "";
    }
    throw Error("ancestralidade não comprovada");
  };
}
const ambientePr = { GITHUB_ACTIONS: "true", GITHUB_SHA: "d".repeat(40),
  GITHUB_EVENT_NAME: "pull_request", GITHUB_REF: "refs/pull/42/merge",
  GITHUB_EVENT_PATH: "/evento.json", GITHUB_REPOSITORY: "LMPrado-DZ23/juridico-ai" };
const eventoPr = () => ({ number: 42, pull_request: { number: 42,
  base: { ref: "fase/web", repo: { full_name: "LMPrado-DZ23/juridico-ai" } },
  head: { sha: head }
} });
const ancestral = (opcoes, ambiente = {}, evento = eventoPr()) => verificarAncestralidadeGit(sha, "fase/web", {
  executarGit: gitSimulado(opcoes), ambiente,
  lerEvento: caminho => {
    assert.equal(caminho, "/evento.json");
    return JSON.stringify(evento);
  }
});
test("fatia aceita SHA ancestral do HEAD e da produtora sem exigir pontas iguais", () => {
  assert.equal(ancestral({}), true);
  assert.equal(ancestral({ atual: "fase/web" }), true);
  assert.equal(ancestral({ ancestralHead: false }), false);
  assert.equal(ancestral({ ancestralProdutor: false }), false);
  assert.equal(ancestral({ referencia: false }), false);
  assert.equal(ancestral({ atual: "outra" }), false);
});
test("HEAD destacado exige evento, ref e SHA do runner", () => {
  assert.equal(ancestral({ atual: null }, ambientePr), true);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_SHA: "inválido" }), false);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_ACTIONS: "" }), false);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_REF: "refs/heads/outra" }), false);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_EVENT_NAME: "pull_request_target" }), false);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_REF: "refs/heads/fase/web",
    GITHUB_EVENT_NAME: "push", GITHUB_SHA: head }), true);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_REF: "refs/heads/fatia/pc-10",
    GITHUB_EVENT_NAME: "push", GITHUB_SHA: head }), true);
});
test("revisão manual exige identificação", () => {
  assert.equal(verificarPassManual(linha()), false);
  assert.equal(verificarPassManual(linha({ evidencia: JSON.stringify({
    revisor: "revisor", referencia: "ata", resultado: "aprovado"
  }) })), true);
});
test("cliente exige token e rejeita HTTP falho", async () => {
  assert.throws(() => clienteGitHub(""));
  await assert.rejects(clienteGitHub("teste", async () => ({ ok: false, status: 403 }))("/teste"));
});

test("cliente reutiliza respostas e consultas simultâneas por caminho", async () => {
  let chamadas = 0;
  const cliente = clienteGitHub("teste", async () => {
    chamadas++;
    return { ok: true, json: async () => ({ valor: chamadas }) };
  });
  const [a, b] = await Promise.all([cliente("/a?ref=1"), cliente("/a?ref=1")]);
  assert.equal(a, b);
  assert.equal(await cliente("/a?ref=1"), a);
  await cliente("/a?ref=2");
  assert.equal(chamadas, 2);
});

test("cliente permite nova tentativa após falha", async () => {
  let chamadas = 0;
  const cliente = clienteGitHub("teste", async () => {
    chamadas++;
    return chamadas === 1 ? { ok: false, status: 503 } : { ok: true, json: async () => ({ ok: true }) };
  });
  await assert.rejects(cliente("/a"));
  assert.deepEqual(await cliente("/a"), { ok: true });
  assert.equal(chamadas, 2);
});

test("PR aceita checkout do head e do merge identificados pelo evento", () => {
  assert.equal(ancestral({ atual: null }, ambientePr), true);
  const evento = eventoPr();
  evento.pull_request.head.sha = sha;
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_SHA: head }, evento), true);
});

test("PR rejeita base, repositório, número e head divergentes", () => {
  for (const alterar of [
    e => e.pull_request.base.ref = "main",
    e => e.pull_request.base.repo.full_name = "outro/repo",
    e => e.number = 43,
    e => e.pull_request.number = 43,
    e => e.pull_request.head.sha = "e".repeat(40),
    e => e.pull_request.head.sha = ""
  ]) {
    const evento = eventoPr();
    alterar(evento);
    assert.equal(ancestral({ atual: null }, ambientePr, evento), false);
  }
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_EVENT_PATH: "" }), false);
  assert.equal(ancestral({ atual: null }, { ...ambientePr, GITHUB_REPOSITORY: "outro/repo" }), false);
});

test("PR rejeita evento ilegível e não dispensa ancestralidade", () => {
  assert.equal(verificarAncestralidadeGit(sha, "fase/web", {
    executarGit: gitSimulado({ atual: null }), ambiente: ambientePr,
    lerEvento: () => "{"
  }), false);
  assert.equal(ancestral({ atual: null, ancestralHead: false }, ambientePr), false);
  assert.equal(ancestral({ atual: null, ancestralProdutor: false }, ambientePr), false);
});
