import { execFileSync } from "node:child_process";

const repositorio = "LMPrado-DZ23/juridico-ai";

export const repositorioEsperado = repositorio;

export const branchesAutorizadas = Object.freeze(["fase/web"]);



export function dataValida(data) {

  return /^\d{4}-\d{2}-\d{2}$/.test(data ?? "") &&

    !Number.isNaN(Date.parse(data)) && new Date(data).toISOString().slice(0, 10) === data;

}



// O nome da etapa vincula o resultado ao ID, ao portao e ao teste da linha.
export function nomeEtapaCi(linha) {
  const identificador = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
  if (!identificador.test(linha.id ?? "") || !identificador.test(linha.portao ?? "") ||
      typeof linha.teste !== "string" || !linha.teste.trim() || /[\r\n]/.test(linha.teste))
    throw new Error("CI exige ID, portao e teste validos na linha");
  return "[" + linha.id + "] [" + linha.portao + "] " + linha.teste;
}

// EvidÃªncias CI novas sÃ£o objetos JSON. Texto histÃ³rico permanece nas linhas PARTIAL.

export function lerProvaCi(linha) {

  nomeEtapaCi(linha);
  if (!dataValida(linha.data) || !/^[a-f0-9]{40}$/i.test(linha.sha ?? ""))

    throw new Error("CI exige data vÃ¡lida e SHA completo");

  let prova;

  try { prova = JSON.parse(linha.evidencia); } catch { throw new Error("CI exige prova JSON"); }

  if (!prova || typeof prova !== "object") throw new Error("Prova CI invÃ¡lida");

  const url = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/actions\/runs\/(\d+)$/.exec(prova.run ?? "");

  if (!url || url[1].toLowerCase() !== repositorio.toLowerCase() ||

      !/^\d+$/.test(String(prova.job ?? "")) || typeof prova.branch !== "string" ||

      !prova.branch.trim() || typeof prova.teste !== "string" || !prova.teste.trim() || prova.teste !== linha.teste ||

      prova.resultado !== "success") throw new Error("CI exige run, job, teste, branch e resultado vÃ¡lidos");

  return { ...prova, runId: url[2] };

}



// A CLI usa o HEAD local entregue. Uma branch diferente ou histórico incompleto falha fechado.

export function verificarAncestralidadeGit(sha, branch, { cwd = process.cwd() } = {}) {

  if (!branchesAutorizadas.includes(branch) || !/^[a-f0-9]{40}$/i.test(sha ?? "")) return false;

  const git = (...args) => execFileSync("git", args, {

    cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]

  }).trim();

  try {

    const head = git("rev-parse", "--verify", "HEAD^{commit}");

    let branchAtual;

    try { branchAtual = git("symbolic-ref", "--quiet", "--short", "HEAD"); }

    catch { branchAtual = null; }

    if (branchAtual && branchAtual !== branch) return false;

    const referencia = branchAtual

      ? "refs/heads/" + branch

      : "refs/remotes/origin/" + branch;

    if (git("rev-parse", "--verify", referencia + "^{commit}") !== head) return false;

    git("merge-base", "--is-ancestor", sha, head);

    return true;

  } catch { return false; }

}



// O chamador pode fornecer um cliente local nos testes. Falha fechada em qualquer erro.

export async function verificarCi(linha, { consultar, branchEsperada, verificarAncestralidade = verificarAncestralidadeGit } = {}) {

  const p = lerProvaCi(linha);

  if (!branchesAutorizadas.includes(branchEsperada) || p.branch !== branchEsperada) throw new Error("Branch divergente");

  if (typeof verificarAncestralidade !== "function" ||

      await verificarAncestralidade(linha.sha, branchEsperada) !== true)

    throw new Error("SHA não comprovado como ancestral do HEAD entregue na branch autorizada");

  if (typeof consultar !== "function") throw new Error("Consulta CI indisponÃ­vel");

  const caminho = "/repos/" + repositorio;

  const run = await consultar(caminho + "/actions/runs/" + p.runId);

  const job = await consultar(caminho + "/actions/jobs/" + p.job);

  if (String(run.id) !== p.runId || run.repository?.full_name?.toLowerCase() !== repositorio.toLowerCase() ||

      run.head_sha?.toLowerCase() !== linha.sha.toLowerCase() || run.head_branch !== branchEsperada ||

      run.status !== "completed" || run.conclusion !== "success" ||

      String(job.id) !== String(p.job) || String(job.run_id) !== p.runId ||

      job.head_sha?.toLowerCase() !== linha.sha.toLowerCase() ||

      job.status !== "completed" || job.conclusion !== "success" ||

      !Array.isArray(job.steps) || !job.steps.some(s =>

        s.name === nomeEtapaCi(linha) && s.status === "completed" && s.conclusion === p.resultado))

    throw new Error("Run, job ou teste nÃ£o confirma a prova declarada");

  return true;

}



export function clienteGitHub(token, fetchImpl = globalThis.fetch) {

  if (!token || typeof fetchImpl !== "function") throw new Error("GITHUB_TOKEN ou fetch indisponÃ­vel");

  return async caminho => {

    const resposta = await fetchImpl("https://api.github.com" + caminho, {

      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },

      redirect: "error", signal: AbortSignal.timeout(15000)

    });

    if (!resposta.ok) throw new Error("Consulta GitHub falhou: HTTP " + resposta.status);

    return resposta.json();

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
