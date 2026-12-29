import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const PORTOES = [
  "G-BASE", "G-APP-1", "G-APP-2", "G-DESK", "G-LOCAL-1", "G-APP-3",
  "PILOTO", "FECHAMENTO_PILOTO", "G-LOCAL-2", "G-ESC-1", "G-ESC-2",
  "G-NUVEM", "G-MOB", "G-TV", "G-AREA", "G-CONS", "G-TREINO", "G-EMP",
  "POS_PILOTO",
];

const ADV_MOTORES = {
  M04: ["01", "01a", "01b", "01c", "04", "07a", "17b", "18"],
  M07: ["02"],
  M11: ["03", "17", "19"],
  M06: ["05", "06", "20"],
  M17: ["08", "08a", "08b", "11", "11a", "11b"],
  M16: ["09", "15b", "16"],
  M13: ["12", "14", "15a"],
  M10: ["13", "13a", "13b"],
  transversal: ["07b", "10", "10a", "10b", "10c", "21"],
};
const NF_MOTORES = { "01": "M05", "02": "M05", "03": "M06", "04": "M04", "11": "M04", "06": "M03", "15": "M15" };
const PRODUCT_COLUMNS = ["id", "requisito", "motor", "prioridade", "portao", "estado", "nivel_ci", "sha", "evidencia", "data", "origem_plano", "criterio_aceite", "persona"];
const FRONT_COLUMNS = ["id", "tela", "origem", "portao", "estado", "nivel_ci", "sha", "evidencia", "data", "criterio_aceite"];

function cells(line) {
  const out = [];
  let part = "";
  let escaped = false;
  for (const char of line.trim()) {
    if (char === "|" && !escaped) { out.push(part.trim()); part = ""; }
    else { part += char; }
    escaped = char === "\\" && !escaped;
    if (char !== "\\") escaped = false;
  }
  out.push(part.trim());
  if (out[0] === "") out.shift();
  if (out.at(-1) === "") out.pop();
  return out.map(value => value.replaceAll("\\|", "|"));
}

function portoesDoTexto(texto) {
  if (/^Todos\b/.test(texto)) return PORTOES.filter(portao => portao !== "POS_PILOTO");
  const encontrados = [...texto.matchAll(/G-(?:BASE|APP-\d|DESK|LOCAL-\d|ESC-\d|NUVEM|MOB|TV|AREA|CONS|TREINO|EMP)\b|FECHAMENTO_PILOTO|\bPILOTO\b|\bPOS_PILOTO\b/g)].map(match => match[0]);
  if (!encontrados.length) throw new Error(`Portão não interpretado: ${texto}`);
  const unicos = [...new Set(encontrados)];
  for (const portao of unicos) if (!PORTOES.includes(portao)) throw new Error(`Portão desconhecido: ${portao}`);
  return unicos;
}

function motorAdv(id) {
  const curto = id.slice(4);
  return Object.entries(ADV_MOTORES).find(([, ids]) => ids.includes(curto) || ids.includes(curto.replace(/[a-z]$/, "")))?.[0] ?? null;
}

function versaoDoPlano(plano) {
  const versao = plano.match(/^\*\*Versão:\*\*\s*([^·\r\n]+)/m)?.[1]?.trim();
  if (!versao) throw new Error("Versão do Plano Mestre ausente");
  return versao;
}

export function extrairProduto(plano) {
  const versao = versaoDoPlano(plano);
  let secao = "";
  let motor = "transversal";
  const registros = [];
  const vistos = new Set();
  for (const original of plano.split(/\r?\n/)) {
    const heading = original.match(/^#{2,5}\s+(\d+(?:\.\d+)*)\.?\s*(.*)$/);
    if (heading) {
      secao = heading[1];
      motor = heading[2].match(/\bM\d{2}\b/)?.[0] ?? "transversal";
    }
    if (!/^\|\s*(?:RQ|ADV|NF)-\d+[a-z]?\s*\|/.test(original)) continue;
    const c = cells(original);
    const id = c[0];
    let requisito, prioridade, portao, criterio, persona, linhaMotor, meta, prova;
    if (/^28\.2\.\d+$/.test(secao) && id.startsWith("RQ-")) {
      if (c.length !== 6) throw new Error(`Tabela RQ inválida: ${id}`);
      [, requisito, persona, prioridade, portao, criterio] = c;
      linhaMotor = motor;
    } else if (secao === "28.3" && id.startsWith("ADV-")) {
      if (c.length !== 6) throw new Error(`Tabela ADV inválida: ${id}`);
      [, requisito, meta, prova, portao, prioridade] = c;
      linhaMotor = motorAdv(id);
      persona = ["ADV-08b"].includes(id) ? "P7" : id === "ADV-09" ? "P8" : ["ADV-07b", "ADV-21"].includes(id) ? "P5, P13" : "P1, P2";
      criterio = `${meta} — ${prova}`;
    } else if (secao === "29" && id.startsWith("NF-")) {
      if (c.length !== 5) throw new Error(`Tabela NF inválida: ${id}`);
      [, requisito, meta, prova, portao] = c;
      prioridade = "MUST";
      persona = "todos";
      linhaMotor = NF_MOTORES[id.slice(3)] ?? "transversal";
      criterio = `${meta} — ${prova}`;
    } else continue;
    if (!linhaMotor) throw new Error(`Motor ausente: ${id}`);
    if (!["MUST", "SHOULD", "COULD"].includes(prioridade)) throw new Error(`Prioridade inválida: ${id}`);
    if (!requisito || !criterio || !persona) throw new Error(`Contrato incompleto: ${id}`);
    for (const portaoExpandido of portoesDoTexto(portao)) {
      const chave = `${id}@${portaoExpandido}`;
      if (vistos.has(chave)) throw new Error(`Requisito duplicado: ${chave}`);
      vistos.add(chave);
      registros.push({ id, requisito, motor: linhaMotor, prioridade, portao: portaoExpandido,
        estado: "NAO_VERIFICADO", nivel_ci: "", sha: "", evidencia: "", data: "",
        origem_plano: `Plano Mestre ${versao} §${secao}`, criterio_aceite: criterio, persona });
    }
  }
  if (!registros.length) throw new Error("Plano sem requisitos");
  return registros;
}

function csvEscape(value) { return `"${String(value ?? "").replaceAll('"', '""')}"`; }
export function serialize(rows, columns) {
  return [columns.map(csvEscape).join(","), ...rows.map(row => columns.map(column => csvEscape(row[column])).join(","))].join("\n") + "\n";
}

export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === "") quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (char !== "\r") field += char;
  }
  if (quoted) throw new Error("CSV com aspas abertas");
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  if (!header) return [];
  return body.filter(r => r.length === header.length).map(r => Object.fromEntries(header.map((key, index) => [key, r[index]])));
}

export function expandFrontend(readme) {
  const rows = [];
  let portao = "";
  for (const line of readme.split(/\r?\n/)) {
    const gate = line.match(/^\*\*Portão:\*\*\s*(.+)$/);
    if (gate) portao = portoesDoTexto(gate[1])[0];
    const table = line.match(/^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|$/);
    if (!table || !portao) continue;
    const [, tela, arquivo, origem, trabalho] = table;
    rows.push({ id: `TELA-${arquivo.replace(/\.html$/i, "").toUpperCase()}`, tela, origem: origem.trim(), portao,
      estado: "NAO_VERIFICADO", nivel_ci: "", sha: "", evidencia: "", data: "",
      criterio_aceite: trabalho.trim() });
  }
  return rows;
}

export function conferirEsperados(esperados, atuais) {
  const chave = row => `${row.id}@${row.portao}`;
  const expected = new Map(esperados.map(row => [chave(row), row]));
  const seen = new Set();
  const errors = [];
  for (const row of atuais) {
    const key = chave(row);
    if (seen.has(key)) errors.push(`Duplicada: ${key}`);
    seen.add(key);
    const e = expected.get(key);
    if (!e) errors.push(`Excedente: ${key}`);
    else for (const field of Object.keys(e).filter(f => !["estado", "nivel_ci", "sha", "evidencia", "data"].includes(f)))
      if (row[field] !== e[field]) errors.push(`Contrato alterado: ${key}:${field}`);
  }
  for (const key of expected.keys()) if (!seen.has(key)) errors.push(`Ausente: ${key}`);
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
  const plano = readFileSync(resolve(root, "docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md"), "utf8");
  const readme = readFileSync(resolve(root, "docs/plano/telas/README.md"), "utf8");
  const productPath = resolve(root, "docs/MATRIZ_ACEITE.csv");
  const frontendPath = resolve(root, "docs/frontend/ACEITE.csv");
  const produto = extrairProduto(plano);
  const frontend = expandFrontend(readme);
  if (process.argv.includes("--check")) {
    const currentProduct = parseCsv(readFileSync(productPath, "utf8"));
    const currentFrontend = parseCsv(readFileSync(frontendPath, "utf8"));
    const errors = [...conferirEsperados(produto, currentProduct), ...conferirEsperados(frontend, currentFrontend)];
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(`Matrizes PASS: produto=${produto.length}, telas=${frontend.length}`);
  } else if (process.argv.includes("--write")) {
    writeFileSync(productPath, serialize(produto, PRODUCT_COLUMNS));
    writeFileSync(frontendPath, serialize(frontend, FRONT_COLUMNS));
    console.log(`Matrizes geradas: produto=${produto.length}, telas=${frontend.length}`);
  } else throw new Error("Uso: node scripts/plano/gerar-matrizes-pc.mjs --write|--check");
}
