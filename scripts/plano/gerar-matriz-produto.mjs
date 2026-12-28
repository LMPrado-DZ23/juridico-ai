import { preservarProduto, resumoMudanca } from "./must-anteriores.mjs";
import { aprovacoesDoDono } from "./aprovacoes-denominador.mjs";
import { execFileSync } from "node:child_process";
import { lerRevisaoManual, autenticarRevisoesManuais, temRevisaoAutenticada } from "./revisao-manual-autenticada.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative, isAbsolute } from "node:path";
import { realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { verificarCi, clienteGitHub, branchesAutorizadas } from "./evidencia-ci.mjs";

const raiz = fileURLToPath(new URL("../../", import.meta.url));
const plano = resolve(raiz, "docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md");
const matriz = resolve(raiz, "docs/MATRIZ_ACEITE.csv");
export const colunas = ["id", "requisito", "motor", "prioridade", "portao", "estado", "nivel_ci", "sha", "evidencia", "data", "origem_plano", "criterio_aceite", "persona"];
const portoes = ["G-WEB-1", "G-WEB-2", "G-DESK", "G-LOCAL-1", "G-WEB-3", "PILOTO", "FECHAMENTO_PILOTO", "G-LOCAL-2", "G-ESC-1", "G-ESC-2", "G-NUVEM", "G-MOB", "G-TV", "G-AREA", "G-CONS", "G-TREINO", "G-EMP", "POS_PILOTO"];
const motoresAdv = {
  "M04": ["01a","01b","01c","04","07a","17b","18"],
  "M07": ["02"], "M11": ["03","17","19"], "M06": ["05","06","20"],
  "M17": ["08a","08b","11"], "M16": ["09","15b","16"],
  "M13": ["12","14","15a"], "M10": ["13a","13b"],
  transversal: ["07b","10a","10b","10c","11a","11b","21"]
};
const motoresNf = { "01":"M05", "02":"M05", "03":"M06", "04":"M04", "11":"M04", "06":"M03", "15":"M15" };
const celulas = linha => linha.split(/(?<!\\)\|/).slice(1, -1).map(c => c.trim().replaceAll("\\|", "|"));
const chave = r => JSON.stringify([r.id, r.portao]);

function extrairPortoes(texto) {
  // POS_PILOTO é uma classificação de adiamento, fora da ordem de §32.1.
  if (/^Todos\b/.test(texto)) return portoes.filter(p => p !== "POS_PILOTO");
  const principal = texto.split(/[,;] (?:depois do|antes do) /)[0];
  const encontrados = [...principal.matchAll(/G-(?:WEB-\d|LOCAL-\d|ESC-\d|[A-Z]+)\b|FECHAMENTO_PILOTO|\bPILOTO\b|POS_PILOTO/g)].map(m => m[0]);
  if (!encontrados.length || encontrados.some(p => !portoes.includes(p))) throw Error("Portão inválido: " + texto);
  return [...new Set(encontrados)];
}

export function gerar(texto) {
  const versao = texto.match(/^\*\*Versão:\*\*\s*([^·\r\n]+)/m)?.[1].trim();
  if (!versao) throw Error("Versão do Plano Mestre ausente");
  let secao = "", motor = "transversal";
  const linhas = [], vistos = new Set();
  for (const linha of texto.split(/\r?\n/)) {
    const titulo = linha.match(/^#{2,5} (\d+(?:\.\d+)*)(?:\.? )/);
    if (titulo) {
      secao = titulo[1];
      const m = linha.match(/\bM\d{2}\b/);
      motor = m ? m[0] : "transversal";
    }
    if (!/^\| (?:RQ|ADV|NF)-\d+[a-z]? \|/.test(linha)) continue;
    const c = celulas(linha);
    const [id, requisito] = c;
    let prioridade, portao, m;
    if (/^28\.2\.\d+$/.test(secao) && id.startsWith("RQ-")) {
      if (c.length !== 6) throw Error("Tabela inválida: " + id);
      [prioridade, portao] = [c[3], c[4]];
      m = motor;
    } else if (secao === "28.3" && id.startsWith("ADV-")) {
      if (c.length !== 6) throw Error("Tabela inválida: " + id);
      [prioridade, portao] = [c[5], c[4]];
      m = Object.entries(motoresAdv).find(([, ids]) => ids.includes(id.slice(4)))?.[0];
      if (!m) throw Error("Motor ADV ausente: " + id);
    } else if (secao === "29" && id.startsWith("NF-")) {
      if (c.length !== 5) throw Error("Tabela inválida: " + id);
      prioridade = "MUST"; portao = c[4]; m = motoresNf[id.slice(3)] ?? "transversal";
    } else continue;
    if (!requisito || !["MUST","SHOULD","COULD"].includes(prioridade)) throw Error("Requisito inválido: " + id);
    const origem_plano = "Plano Mestre " + versao + " §" + secao;
    const criterio_aceite = id.startsWith("RQ-") ? c[5] : id.startsWith("ADV-") ? c[2] + " — " + c[3] : c[2] + " — " + c[3];
    const persona = id.startsWith("RQ-") ? c[2] : id.startsWith("NF-") ? "todos" : (["ADV-08b"].includes(id) ? "P7" : id === "ADV-09" ? "P8" : ["ADV-07b","ADV-21"].includes(id) ? "visitante do site" : "P1, P2");
    if (!criterio_aceite || !persona) throw Error("Contrato incompleto: " + id);
    for (const p of extrairPortoes(portao)) {
      const r = { id, requisito, motor: m, prioridade, portao: p, estado: "NAO_VERIFICADO", nivel_ci: "", sha: "", evidencia: "", data: "", origem_plano, criterio_aceite, persona };
      if (vistos.has(chave(r))) throw Error("Linha duplicada: " + chave(r));
      vistos.add(chave(r)); linhas.push(r);
    }
  }
  if (!linhas.length) throw Error("Plano sem requisitos");
  return linhas;
}

export function serializar(linhas) {
  const q = s => '"' + String(s).replaceAll('"', '""') + '"';
  return [colunas.map(q).join(","), ...linhas.map(r => colunas.map(c => q(r[c] ?? "")).join(","))].join("\n") + "\n";
}

export function lerCsv(texto) {
  const registros = []; let linha = [], campo = "", aspas = false, inicio = true;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i+1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"' && inicio) { aspas = true; inicio = false; }
    else if (c === ",") { linha.push(campo); campo = ""; inicio = true; }
    else if (c === "\n" || (c === "\r" && texto[i+1] === "\n")) {
      if (c === "\r") i++;
      linha.push(campo); registros.push(linha); linha = []; campo = ""; inicio = true;
    } else { if (c === '"') throw Error("CSV inválido"); campo += c; inicio = false; }
  }
  if (aspas) throw Error("CSV com aspas abertas");
  if (linha.length || campo) registros.push([...linha, campo]);
  const cabecalho = registros.shift();
  if (JSON.stringify(cabecalho) !== JSON.stringify(colunas)) throw Error("Cabeçalho inválido");
  return registros.map(c => {
    if (c.length !== colunas.length) throw Error("Número de colunas inválido");
    return Object.fromEntries(colunas.map((k, i) => [k, c[i]]));
  });
}

const contrato = r => JSON.stringify([...colunas.slice(0, 5), ...colunas.slice(10)].map(c => r[c]));
// Referências locais são relativas à raiz e vinculadas ao conteúdo por SHA-256.
function lerReferencia(evidencia, base = raiz) {
  const p = JSON.parse(evidencia);
  if (typeof p.referencia !== "string" || isAbsolute(p.referencia) ||
      !/^[a-f0-9]{64}$/i.test(p.sha256 ?? "")) throw Error("Referência local inválida");
  const destino = realpathSync(resolve(base, p.referencia));
  const rel = relative(realpathSync(base), destino);
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) throw Error("Referência fora do repositório");
  const conteudo = readFileSync(destino);
  if (createHash("sha256").update(conteudo).digest("hex") !== p.sha256.toLowerCase())
    throw Error("Hash da referência divergente");
  return JSON.parse(conteudo.toString("utf8"));
}

function provaManualValida(r, base, revisoesAutenticadas) {
  try {
    lerRevisaoManual(r, base);
    return temRevisaoAutenticada(revisoesAutenticadas, r);
  } catch { return false; }
}

export async function verificarManuaisProduto(linhas, { base = raiz, consultar } = {}) {
  return autenticarRevisoesManuais(linhas, { base, consultar });
}

function decisaoNaoAplicavel(r, base, revisoesAutenticadas) {
  try {
    if (r.id !== "RQ-53" || r.portao !== "G-WEB-3" || !provaManualValida(r, base, revisoesAutenticadas)) return false;
    const d = lerReferencia(r.evidencia, base);
    return d.id === r.id && d.portao === r.portao && d.data === r.data &&
      /^\d{4}-\d{2}-\d{2}$/.test(r.data) && !Number.isNaN(Date.parse(r.data)) &&
      new Date(r.data).toISOString().slice(0, 10) === r.data &&
      typeof d.responsavel === "string" && !!d.responsavel.trim() &&
      typeof d.justificativa === "string" && !!d.justificativa.trim() &&
      d.registro_g3 === "ausente" && d.opcao_oculta === true &&
      d.contas?.ChatGPT === "sem_registro" && d.contas?.Claude === "sem_registro";
  } catch { return false; }
}

export function verificar(esperadas, atuais, { base = raiz, revisoesAutenticadas = undefined } = {}) {
  const erros = [], mapa = new Map(esperadas.map(r => [chave(r), r])), vistos = new Set();
  for (const r of atuais) {
    const k = chave(r), e = mapa.get(k);
    if (vistos.has(k)) erros.push("Duplicada: " + k);
    vistos.add(k);
    if (!e) erros.push("Excedente: " + k);
    else if (contrato(e) !== contrato(r)) erros.push("Contrato alterado: " + k);
    if (!["NAO_VERIFICADO","LOCAL_VERIFIED","PARTIAL","BLOQUEADO_POR_BACKEND","BLOQUEADO_POR_DONO","CI_VERIFIED","PASS","NAO_APLICAVEL"].includes(r.estado)) erros.push("Estado inválido: " + k);
    if (r.estado === "PASS" && !provaManualValida(r, base, revisoesAutenticadas)) erros.push("Prova manual inválida: " + k);
    if (r.estado === "CI_VERIFIED" && (!/^[a-f\d]{40}$/i.test(r.sha) || !r.evidencia || !r.nivel_ci))
      erros.push("Prova incompleta: " + k);
    if (r.estado === "NAO_APLICAVEL" && !decisaoNaoAplicavel(r, base, revisoesAutenticadas))
      erros.push("Exceção inválida: " + k);
  }
  for (const k of mapa.keys()) if (!vistos.has(k)) erros.push("Ausente: " + k);
  return erros;
}

// O step identifica a linha independentemente da prova.
export const nomeTesteCi = r => r.id + "@" + r.portao;

// CI só é confirmado por consulta ao run, job e step. Sem consulta, falha fechado.
export async function verificarComCi(esperadas, atuais, { consultar, verificarAncestralidade, base = raiz, revisoesAutenticadas } = {}) {
  const erros = [];
  if (!revisoesAutenticadas) {
    try { revisoesAutenticadas = await verificarManuaisProduto(atuais, { base, consultar }); }
    catch (e) { erros.push("Revisão manual não autenticada: " + e.message); revisoesAutenticadas = undefined; }
  }
  erros.push(...verificar(esperadas, atuais, { base, revisoesAutenticadas }));
  for (const r of atuais.filter(r => r.estado === "CI_VERIFIED")) {
    try {
      const prova = JSON.parse(r.evidencia);
      if (r.nivel_ci !== "branch" || !branchesAutorizadas.includes(prova.branch))
        throw Error("Nível ou branch inválido");
      await verificarCi({ ...r, teste: nomeTesteCi(r) }, { consultar, verificarAncestralidade, branchEsperada: prova.branch });
    } catch (e) { erros.push("CI não verificado: " + chave(r) + " — " + e.message); }
  }
  return erros;
}

// O denominador conta linhas MUST por portão e exclui apenas a exceção comprovada.
export function resumoMust(antes, depois, opcoes = {}) {
  const contar = linhas => linhas.filter(r => r.prioridade === "MUST" &&
    !(r.estado === "NAO_APLICAVEL" && decisaoNaoAplicavel(r, opcoes.base ?? raiz, opcoes.revisoesAutenticadas))).length;
  const anteriores = new Set(antes.filter(r => r.prioridade === "MUST").map(chave));
  const novos = new Set(depois.filter(r => r.prioridade === "MUST").map(chave));
  return { anterior: contar(antes), atual: contar(depois),
    removidos: [...anteriores].filter(k => !novos.has(k)),
    incluidos: [...novos].filter(k => !anteriores.has(k)),
    naoAplicaveis: depois.filter(r => r.prioridade === "MUST" && r.estado === "NAO_APLICAVEL" &&
      decisaoNaoAplicavel(r, opcoes.base ?? raiz, opcoes.revisoesAutenticadas)).map(chave) };
}

export function reconciliar(esperadas, anteriores, opcoes = {}) {
  const mapa = new Map();
  for (const r of anteriores) {
    if (mapa.has(chave(r))) throw Error("Linha anterior duplicada: " + chave(r));
    mapa.set(chave(r), r);
  }
  return esperadas.map(r => {
    const antiga = mapa.get(chave(r));
    return antiga && contrato(antiga) === contrato(r) && !verificar([r], [antiga], opcoes).length ? antiga : r;
  });
}

export function criarConsultaCi(atuais, { token = process.env.GITHUB_TOKEN, criarCliente = clienteGitHub } = {}) {
  return atuais.some(r => ["CI_VERIFIED", "PASS", "NAO_APLICAVEL"].includes(r.estado)) ? criarCliente(token) : undefined;
}

export function interpretarArgumentos(args) {
  if (args.length === 1 && args[0] === "--write") return "--write";
  if (args.length === 1 && ["--check", "--check-ci"].includes(args[0])) return "--check";
  if (args.length === 2 && args[0] === "--check" && args[1] === "--check-ci") return "--check";
  throw Error("Uso: node gerar-matriz-produto.mjs --check [--check-ci] | --write");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const modo = interpretarArgumentos(args);
    let atuais;
    try { atuais = lerCsv(readFileSync(matriz, "utf8")); }
    catch (e) { if (e.code !== "ENOENT") throw e; atuais = []; }
    const registro = readFileSync("docs/checkpoints/CHECKPOINT.md", "utf8");
    const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const consultarDono = process.env.GITHUB_TOKEN ? clienteGitHub(process.env.GITHUB_TOKEN) : undefined;
    const aprovacoes = await aprovacoesDoDono(registro, head, consultarDono);
    const esperadas = preservarProduto(gerar(readFileSync(plano, "utf8")), undefined, aprovacoes);
    const consultar = criarConsultaCi(atuais);
    const revisoesAutenticadas = await verificarManuaisProduto(atuais, { consultar });
    const opcoes = { revisoesAutenticadas };
    const errosProvas = await verificarComCi(atuais, atuais, { consultar, revisoesAutenticadas });
    if (errosProvas.length) throw Error(errosProvas.join("\n"));
    const resumo = resumoMust(atuais, reconciliar(esperadas, atuais, opcoes));
    console.log("Denominador MUST: " + JSON.stringify(resumo));
    if (modo === "--write") {
      for (const antiga of atuais.filter(r => r.prioridade === "MUST")) {
        const nova = esperadas.find(r => chave(r) === chave(antiga));
        if (!nova || contrato(nova) !== contrato(antiga)) {
          if (!aprovacoes.has(antiga.id + ":" + resumoMudanca(atuais, esperadas, antiga.id)))
            throw Error("MUST removido ou alterado; registre e obtenha aprovação antes de substituir: " + chave(antiga));
        }
      }
      for (const erro of verificar(esperadas, atuais, opcoes)) console.log("Reconciliação: " + erro);
      writeFileSync(matriz, serializar(reconciliar(esperadas, atuais, opcoes)));
    } else {
      const erros = verificar(esperadas, atuais, opcoes);
      if (erros.length) throw Error(erros.join("\n"));
    }
    const must = esperadas.filter(r => r.prioridade === "MUST").length;
    console.log(esperadas.length + " linhas, " + must + " MUST");
    for (const p of portoes) console.log(p + ": " + esperadas.filter(r => r.portao === p).length);
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
