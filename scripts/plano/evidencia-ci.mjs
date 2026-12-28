import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const repositorio = "LMPrado-DZ23/juridico-ai";
export const repositorioEsperado = repositorio;
export const branchesAutorizadas = Object.freeze(["fase/web"]);

// Registro mantido por revisão de código. Sem entrada aprovada, nenhuma prova CI passa.
// Cada entrada vincula id, portao, teste, workflowId, workflowPath, workflowSha256,
// jobName, sourcePath, sourceSha256 e command. Os hashes fixam os arquivos revisados.
export const registroCiAutorizado = Object.freeze([]);

export function dataValida(data) {
  return /^\d{4}-\d{2}-\d{2}$/.test(data ?? "") &&
    !Number.isNaN(Date.parse(data)) && new Date(data).toISOString().slice(0, 10) === data;
}

export function nomeEtapaCi(linha) {
  const identificador = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
  if (!identificador.test(linha.id ?? "") || !identificador.test(linha.portao ?? "") ||
      typeof linha.teste !== "string" || !linha.teste.trim() || /[\r\n]/.test(linha.teste))
    throw new Error("CI exige ID, portão e teste válidos na linha");
  return "[" + linha.id + "] [" + linha.portao + "] " + linha.teste;
}

export function lerProvaCi(linha) {
  nomeEtapaCi(linha);
  if (!dataValida(linha.data) || !/^[a-f0-9]{40}$/i.test(linha.sha ?? ""))
    throw new Error("CI exige data válida e SHA completo");
  let prova;
  try { prova = JSON.parse(linha.evidencia); } catch { throw new Error("CI exige prova JSON"); }
  if (!prova || typeof prova !== "object") throw new Error("Prova CI inválida");
  const url = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/actions\/runs\/(\d+)$/.exec(prova.run ?? "");
  if (!url || url[1].toLowerCase() !== repositorio.toLowerCase() ||
      !/^\d+$/.test(String(prova.job ?? "")) || typeof prova.branch !== "string" ||
      !prova.branch.trim() || prova.teste !== linha.teste || prova.resultado !== "success")
    throw new Error("CI exige run, job, teste, branch e resultado válidos");
  return { ...prova, runId: url[2] };
}

// O SHA precisa pertencer tanto ao HEAD entregue quanto à referência produtora.
// Em checkout destacado, o contexto confiável do runner deve identificar o HEAD.
// Um PR de merge pode ter HEAD distinto da ponta da branch produtora.
// Histórico raso ou referência produtora ausente falham fechado.
export function verificarAncestralidadeGit(sha, branch, {
  cwd = process.cwd(), ambiente = process.env,
  lerEvento = caminho => readFileSync(caminho, "utf8"),
  executarGit = (...args) => execFileSync("git", args, {
    cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]
  }).trim()
} = {}) {
  if (!branchesAutorizadas.includes(branch) || !/^[a-f0-9]{40}$/i.test(sha ?? "")) return false;
  try {
    const head = executarGit("rev-parse", "--verify", "HEAD^{commit}").toLowerCase();
    let atual;
    try { atual = executarGit("symbolic-ref", "--quiet", "--short", "HEAD"); }
    catch { atual = null; }
    const evento = ambiente.GITHUB_EVENT_NAME;
    const ref = ambiente.GITHUB_REF ?? "";
    const pr = ambiente.GITHUB_ACTIONS === "true" && evento === "pull_request";
    if (pr) {
      const numero = /^refs\/pull\/([1-9]\d*)\/merge$/.exec(ref)?.[1];
      if (!numero || !ambiente.GITHUB_EVENT_PATH ||
          ambiente.GITHUB_REPOSITORY?.toLowerCase() !== repositorio.toLowerCase() ||
          !/^[a-f0-9]{40}$/i.test(ambiente.GITHUB_SHA ?? "")) return false;
      const dados = JSON.parse(lerEvento(ambiente.GITHUB_EVENT_PATH));
      const pedido = dados?.pull_request;
      if (String(dados?.number) !== numero || String(pedido?.number) !== numero ||
          pedido?.base?.ref !== branch ||
          pedido?.base?.repo?.full_name?.toLowerCase() !== repositorio.toLowerCase() ||
          !/^[a-f0-9]{40}$/i.test(pedido?.head?.sha ?? "") ||
          ![ambiente.GITHUB_SHA.toLowerCase(), pedido.head.sha.toLowerCase()].includes(head)) return false;
      // GITHUB_SHA pode ser o merge sintético. O head explícito vem do evento,
      // e a base precisa ser a produtora autorizada no repositório esperado.
      if (atual !== null && atual !== branch && !/^fatia\/[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(atual)) return false;
    } else if (atual !== null) {
      if (atual !== branch && !/^fatia\/[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(atual)) return false;
    } else {
      if (ambiente.GITHUB_ACTIONS !== "true" || ambiente.GITHUB_SHA?.toLowerCase() !== head) return false;
      const refFase = ref === "refs/heads/" + branch;
      const refFatia = /^refs\/heads\/fatia\/[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(ref);
      if (!["push", "workflow_dispatch"].includes(evento) || !(refFase || refFatia)) return false;
    }
    const referencias = ["refs/heads/" + branch, "refs/remotes/origin/" + branch];
    let comprovado = false;
    for (const ref of referencias) {
      try {
        const produtor = executarGit("rev-parse", "--verify", ref + "^{commit}");
        executarGit("merge-base", "--is-ancestor", sha, produtor);
        comprovado = true;
        break;
      } catch { /* Tenta a outra referência local disponível. */ }
    }
    if (!comprovado) return false;
    executarGit("merge-base", "--is-ancestor", sha, head);
    return true;
  } catch { return false; }
}

function arquivoConfirmado(resposta, hash) {
  if (!/^[a-f0-9]{64}$/i.test(hash ?? "") || resposta?.type !== "file" ||
      resposta.encoding !== "base64" || typeof resposta.content !== "string") return null;
  const bytes = Buffer.from(resposta.content, "base64");
  if (createHash("sha256").update(bytes).digest("hex") !== hash.toLowerCase()) return null;
  return bytes.toString("utf8");
}

function caminhoValido(path) {
  return typeof path === "string" && /^[A-Za-z0-9._/-]+$/.test(path) &&
    path.split("/").every(p => p && p !== "." && p !== "..");
}

// registro é configuração confiável do código; nunca deve vir do CSV ou da prova.
export async function verificarCi(linha, {
  consultar, branchEsperada, verificarAncestralidade = verificarAncestralidadeGit,
  registro = registroCiAutorizado
} = {}) {
  const p = lerProvaCi(linha);
  if (!branchesAutorizadas.includes(branchEsperada) || p.branch !== branchEsperada)
    throw new Error("Branch divergente");
  const entradas = registro.filter(r => r.id === linha.id && r.portao === linha.portao && r.teste === linha.teste);
  if (entradas.length !== 1) throw new Error("Requisito sem registro CI autorizado único");
  const r = entradas[0];
  if (!/^\d+$/.test(String(r.workflowId ?? "")) ||
      !caminhoValido(r.workflowPath) || !/^\.github\/workflows\/[^/]+\.ya?ml$/.test(r.workflowPath) ||
      !caminhoValido(r.sourcePath) || typeof r.jobName !== "string" || !r.jobName.trim() ||
      typeof r.command !== "string" || !r.command.trim() || /[\r\n]/.test(r.command))
    throw new Error("Registro CI incompleto");
  if (typeof verificarAncestralidade !== "function" ||
      await verificarAncestralidade(linha.sha, branchEsperada) !== true)
    throw new Error("SHA não comprovado no HEAD e na branch produtora autorizada");
  if (typeof consultar !== "function") throw new Error("Consulta CI indisponível");
  const base = "/repos/" + repositorio;
  const run = await consultar(base + "/actions/runs/" + p.runId);
  const job = await consultar(base + "/actions/jobs/" + p.job);
  const workflow = await consultar(base + "/actions/workflows/" + r.workflowId);
  if (String(run.id) !== p.runId || run.repository?.full_name?.toLowerCase() !== repositorio.toLowerCase() ||
      run.head_sha?.toLowerCase() !== linha.sha.toLowerCase() || run.head_branch !== branchEsperada ||
      String(run.workflow_id) !== String(r.workflowId) || String(workflow.id) !== String(r.workflowId) ||
      workflow.path !== r.workflowPath || run.path !== r.workflowPath ||
      run.event !== "push" || run.status !== "completed" || run.conclusion !== "success" ||
      String(job.id) !== String(p.job) || String(job.run_id) !== p.runId ||
      job.head_sha?.toLowerCase() !== linha.sha.toLowerCase() || job.name !== r.jobName ||
      job.status !== "completed" || job.conclusion !== "success" ||
      !Array.isArray(job.steps) || !job.steps.some(s =>
        s.name === nomeEtapaCi(linha) && s.status === "completed" && s.conclusion === p.resultado))
    throw new Error("Run, workflow, job ou etapa não confirma a prova declarada");
  const obterArquivo = path => consultar(base + "/contents/" + path + "?ref=" + linha.sha);
  const yaml = arquivoConfirmado(await obterArquivo(r.workflowPath), r.workflowSha256);
  const fonte = arquivoConfirmado(await obterArquivo(r.sourcePath), r.sourceSha256);
  if (yaml === null || fonte === null || !fonte.split(/\r?\n/).some(l => l.trim() === r.command))
    throw new Error("Fontes do comando CI não correspondem ao registro revisado");
  // Os hashes pressupõem revisão humana da associação entre etapa e comando.
  // A API de jobs não fornece o comando executado nem atesta o comportamento do script.
  return true;
}

export function clienteGitHub(token, fetchImpl = globalThis.fetch) {
  if (!token || typeof fetchImpl !== "function") throw new Error("GITHUB_TOKEN ou fetch indisponível");
  // Cache por instância e caminho completo, incluindo a consulta da URL.
  // Compartilha consultas em andamento; falhas não são armazenadas.
  const cache = new Map();
  return caminho => {
    if (!cache.has(caminho)) {
      const consulta = (async () => {
        const resposta = await fetchImpl("https://api.github.com" + caminho, {
          headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
          redirect: "error", signal: AbortSignal.timeout(15000)
        });
        if (!resposta.ok) throw new Error("Consulta GitHub falhou: HTTP " + resposta.status);
        return resposta.json();
      })();
      cache.set(caminho, consulta);
      consulta.catch(() => cache.delete(caminho));
    }
    return cache.get(caminho);
  };
}

export function verificarPassManual(linha) {
  if (!dataValida(linha.data)) return false;
  try {
    const p = JSON.parse(linha.evidencia);
    return typeof p.revisor === "string" && p.revisor.trim().length > 0 &&
      typeof p.referencia === "string" && p.referencia.trim().length > 0 &&
      p.resultado === "aprovado";
  } catch { return false; }
}
