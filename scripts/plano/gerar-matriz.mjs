// AP-10: gera e confere a matriz oficial do produto a partir do Plano Mestre.
// Não atribui estado, SHA ou evidência de execução: ausência de prova continua
// explícita e nunca vira PASS por geração automática.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { extrairRequisitos } from "./extrair-requisitos.mjs";
import { expandirPortoes, PORTOES } from "./expandir-portoes.mjs";

export const COLUNAS = [
  "id", "requisito", "motor", "prioridade", "portao", "estado",
  "nivel_ci", "sha", "evidencia", "data", "secao_origem",
];

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const planoPadrao = path.join(raiz, "docs", "plano", "PLANO_MESTRE_DZ23_JURIDICO_AI.md");
const matrizPadrao = path.join(raiz, "docs", "MATRIZ_ACEITE.csv");

function csv(texto) {
  const valor = String(texto ?? "");
  return /[",\r\n]/.test(valor) ? `"${valor.replaceAll('"', '""')}"` : valor;
}

function parseCsv(linhas) {
  const saida = [];
  for (const linha of linhas.split(/\r?\n/)) {
    if (!linha.trim()) continue;
    const campos = [];
    let atual = "";
    let quoted = false;
    for (let i = 0; i < linha.length; i++) {
      const caractere = linha[i];
      if (caractere === '"' && quoted && linha[i + 1] === '"') { atual += '"'; i++; continue; }
      if (caractere === '"') { quoted = !quoted; continue; }
      if (caractere === "," && !quoted) { campos.push(atual); atual = ""; continue; }
      atual += caractere;
    }
    campos.push(atual);
    saida.push(campos);
  }
  if (!saida.length) throw new Error("Matriz vazia");
  const cabecalho = saida[0];
  if (cabecalho.join("\0") !== COLUNAS.join("\0")) {
    throw new Error(`Colunas da matriz inválidas: esperado ${COLUNAS.join(",")}`);
  }
  return saida.slice(1).map(campos => Object.fromEntries(COLUNAS.map((coluna, i) => [coluna, campos[i] ?? ""])));
}

export function gerarRegistros(textoPlano) {
  const extraido = extrairRequisitos(textoPlano);
  const registros = [];
  for (const requisito of extraido.registros) {
    const portoes = expandirPortoes(requisito.portao_original).portoes;
    if (!portoes.length) {
      throw new Error(`${requisito.id}: nenhum portão reconhecido em ${requisito.portao_original}`);
    }
    for (const portao of portoes) {
      registros.push({
        id: portoes.length === 1 ? requisito.id : `${requisito.id}@${portao}`,
        requisito: requisito.requisito,
        motor: requisito.motor ?? "NAO_DECLARADO",
        prioridade: requisito.prioridade,
        portao,
        estado: "NAO_VERIFICADO",
        nivel_ci: "NOT_RUN",
        sha: "",
        evidencia: `docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md:${requisito.linha}`,
        data: "",
        secao_origem: requisito.secao_origem,
      });
    }
  }
  return { registros, ambiguidades: extraido.ambiguidades };
}

export function serializarMatriz(registros) {
  return `${COLUNAS.join(",")}\n${registros.map(registro =>
    COLUNAS.map(coluna => csv(registro[coluna])).join(",")).join("\n")}\n`;
}

export function verificarMatriz(textoPlano, textoMatriz) {
  const esperado = gerarRegistros(textoPlano).registros;
  const recebido = parseCsv(textoMatriz);
  const erros = [];
  const porId = new Map();
  for (const linha of recebido) {
    if (porId.has(linha.id)) erros.push(`ID duplicado: ${linha.id}`);
    porId.set(linha.id, linha);
    if (!PORTOES.includes(linha.portao)) erros.push(`${linha.id}: portão inválido: ${linha.portao}`);
    if (!/^(MUST|SHOULD|COULD)$/.test(linha.prioridade)) erros.push(`${linha.id}: prioridade inválida`);
  }
  const esperadoIds = new Set(esperado.map(linha => linha.id));
  for (const linha of esperado) {
    const atual = porId.get(linha.id);
    if (!atual) { erros.push(`linha ausente: ${linha.id}`); continue; }
    for (const campo of ["requisito", "motor", "prioridade", "portao", "secao_origem"]) {
      if (atual[campo] !== linha[campo]) erros.push(`${linha.id}: ${campo} diverge do Plano Mestre`);
    }
  }
  for (const linha of recebido) if (!esperadoIds.has(linha.id)) erros.push(`linha extra: ${linha.id}`);
  return { ok: erros.length === 0, erros, esperado: esperado.length, recebido: recebido.length };
}

function main() {
  const args = new Set(process.argv.slice(2));
  const plano = fs.readFileSync(planoPadrao, "utf8");
  if (args.has("--write")) {
    const { registros, ambiguidades } = gerarRegistros(plano);
    fs.mkdirSync(path.dirname(matrizPadrao), { recursive: true });
    fs.writeFileSync(matrizPadrao, serializarMatriz(registros), "utf8");
    console.log(JSON.stringify({ arquivo: "docs/MATRIZ_ACEITE.csv", linhas: registros.length, ambiguidades: ambiguidades.length }));
    return;
  }
  const resultado = verificarMatriz(plano, fs.readFileSync(matrizPadrao, "utf8"));
  if (!resultado.ok) throw new Error(resultado.erros.join("\n"));
  console.log(JSON.stringify(resultado));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
