import { gruposPortoes, excecoesPortoes } from "./conferir-matriz-interface.mjs";
import { clienteGitHub, repositorioEsperado } from "./evidencia-ci.mjs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function lerCsv(texto) {
  const linhas = [];
  let linha = [], campo = "", citado = false;
  texto = texto.replace(/^\uFEFF/, "");
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === '"') {
      if (citado && texto[i + 1] === '"') { campo += '"'; i++; }
      else citado = !citado;
    } else if (!citado && c === ",") { linha.push(campo); campo = ""; }
    else if (!citado && (c === "\n" || c === "\r")) {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some(Boolean)) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  if (citado) throw new Error("CSV com aspas abertas");
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const cabecalho = linhas.shift() ?? [];
  return linhas.map((valores) => {
    if (valores.length !== cabecalho.length) throw new Error("CSV com colunas inconsistentes");
    return Object.fromEntries(cabecalho.map((nome, i) => [nome, valores[i]]));
  });
}

const portaoValido = (p) => /^(?:G-[A-Z]+(?:-\d+)?|PILOTO|FECHAMENTO_PILOTO|POS_PILOTO)$/.test(p ?? "");

const assinatura = (r) => JSON.stringify([r.id, r.prioridade, r.requisito, r.portao ?? "", r.criterio_aceite ?? "", r.resultado_esperado ?? "", r.teste ?? "", r.motor ?? "", r.persona ?? ""]);
const grupo = (linhas, id) => linhas.filter((r) => r.id === id).map(assinatura).sort();

export function comparar(antes, depois, { portaoInicial = () => null, aprovacoesVerificadas = new Set() } = {}) {
  const alteracoes = [];
  const ids = new Set(antes.filter((r) => r.prioridade === "MUST").map((r) => r.id));
  for (const id of ids) {
    const antigas = antes.filter((r) => r.id === id && r.prioridade === "MUST");
    const novas = depois.filter((r) => r.id === id);
    const preservadas = antigas.every((a) => novas.some((n) =>
      n.prioridade === "MUST" && n.requisito === a.requisito &&
      (n.portao === a.portao || (!portaoValido(a.portao) && n.portao === portaoInicial(a))) &&
      (!a.criterio_aceite || n.criterio_aceite === a.criterio_aceite) &&
      (!a.resultado_esperado || n.resultado_esperado === a.resultado_esperado) &&
      (!a.teste || n.teste === a.teste) &&
      (!a.motor || n.motor === a.motor) &&
      (!a.persona || n.persona === a.persona)
    ));
    if (preservadas) continue;
    const resumo = createHash("sha256").update(JSON.stringify([grupo(antes, id), grupo(depois, id)])).digest("hex");
    // Apenas evidências autenticadas externamente podem compor este conjunto.
    // O texto do próprio checkpoint nunca concede aprovação.
    const aprovado = aprovacoesVerificadas.has(id + ":" + resumo);
    alteracoes.push({ id, resumo, aprovado });
  }
  const anteriores = new Set(antes.map(assinatura));
  const inclusoes = depois.filter((r) => r.prioridade === "MUST" && !anteriores.has(assinatura(r))).map((r) => r.id);
  return { alteracoes, inclusoes: [...new Set(inclusoes)].sort() };
}

// A aprovação deve constar na review autenticada do dono no PR deste HEAD.
// Um registro local sozinho não autoriza nenhuma mudança.
export async function aprovacoesDoDono(registro, head, consultar) {
  const aprovadas = new Set();
  if (typeof consultar !== "function") return aprovadas;
  const linhas = [...registro.matchAll(/^DENOMINADOR_APROVADO ([\w-]+) ([a-f0-9]{64}) PR (\d+)$/gm)];
  for (const [, id, resumo, pr] of linhas) {
    const caminho = "/repos/" + repositorioEsperado + "/pulls/" + pr;
    const info = await consultar(caminho);
    if (info.head?.sha !== head || info.head?.repo?.full_name !== repositorioEsperado ||
        info.base?.repo?.full_name !== repositorioEsperado || info.base?.ref !== "fase/web" ||
        !info.head?.ref?.startsWith("fatia/")) continue;
    const reviews = await consultar(caminho + "/reviews?per_page=100");
    if (!Array.isArray(reviews) || reviews.length >= 100) continue;
    const doDono = reviews.filter(r => r.user?.login?.toLowerCase() === "lmprado-dz23" &&
      ["APPROVED","CHANGES_REQUESTED","DISMISSED"].includes(r.state))
      .sort((a,b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? "") || a.id-b.id);
    const ultima = doDono.at(-1);
    const linha = "DENOMINADOR_APROVADO " + id + " " + resumo + " PR " + pr;
    if (ultima?.state === "APPROVED" && ultima.commit_id === head &&
        (ultima.body ?? "").split(/\r?\n/).includes(linha)) aprovadas.add(id + ":" + resumo);
  }
  return aprovadas;
}

async function principal() {
  const base = process.argv[process.argv.indexOf("--base") + 1];
  if (!base || !/^[a-f0-9]{40}$/i.test(base)) throw new Error("Informe --base com SHA completo");
  let falhou = false;
  const registro = readFileSync("docs/checkpoints/CHECKPOINT.md", "utf8");
  const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding:"utf8" }).trim();
  const consultar = process.env.GITHUB_TOKEN ? clienteGitHub(process.env.GITHUB_TOKEN) : undefined;
  const aprovacoesVerificadas = await aprovacoesDoDono(registro, head, consultar);
  for (const arquivo of ["docs/MATRIZ_ACEITE.csv", "docs/frontend/ACEITE.csv"]) {
    const existeNaBase = execFileSync("git", ["ls-tree", "--name-only", base, "--", arquivo], { encoding: "utf8" }).trim();
    if (!existeNaBase) { console.log(arquivo + ": matriz nova"); continue; }
    if (!existsSync(arquivo)) throw new Error("Matriz removida: " + arquivo);
    const anterior = execFileSync("git", ["show", base + ":" + arquivo], { encoding: "utf8", maxBuffer: 20_000_000 });
    const linhasBase = lerCsv(anterior);
    const legados = linhasBase.filter((r) => r.prioridade === "MUST" && r.portao && !portaoValido(r.portao));
    if (legados.length) console.log(arquivo + ": portoes legados invalidos a inicializar: " + legados.map((r) => r.id).join(", "));
    const resultado = comparar(linhasBase, lerCsv(readFileSync(arquivo, "utf8")), { aprovacoesVerificadas, portaoInicial: arquivo.includes("frontend/") ? (r) => (excecoesPortoes[r.id] ?? gruposPortoes[r.id.match(/^(FE-\d+|F\d+-\d+)/)?.[1]])?.[0] ?? null : () => null });
    console.log(arquivo + ": inclusoes MUST " + resultado.inclusoes.join(", "));
    for (const a of resultado.alteracoes) {
      console.log(a.id + " " + a.resumo + (a.aprovado ? " aprovado" : " exige registro do dono e revisao"));
      if (!a.aprovado) falhou = true;
    }
  }
  if (falhou) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal().catch(e => { console.error(e.message); process.exitCode = 1; });
