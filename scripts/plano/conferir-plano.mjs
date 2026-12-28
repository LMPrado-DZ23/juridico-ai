// Confere a completude e a coerência do Plano Mestre. Uso: npm run check:plano
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PORTOES = [
  "G-BASE", "G-APP-1", "G-APP-2", "G-APP-3", "G-DESK", "G-LOCAL-1", "G-LOCAL-2", "PILOTO",
  "FECHAMENTO_PILOTO", "G-NUVEM", "G-MOB", "G-ESC-1", "G-ESC-2", "G-TV", "G-AREA",
  "G-CONS", "G-TREINO", "G-EMP", "POS_PILOTO",
];
const CAMPOS_RITO = [
  "Portão", "Fases, em ordem", "Participantes", "Eventos", "Depende de",
  "Regras de transição", "Conclui com", "Testes próprios",
];
const HISTORICO = /\d\d\/12\/2026.{0,40}(dono|decisão)|Supabase|T3 Code|AdvogaIA|F0-[AB]|\bW-[1-3]\b/;

const celulas = (linha) => linha.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());

export function secao(texto, numero) {
  const linhas = texto.split("\n");
  const inicio = linhas.findIndex((l) => new RegExp(`^#{2,5} ${numero.replaceAll(".", "\\.")}\\.? `).test(l));
  if (inicio < 0) return "";
  const nivel = linhas[inicio].match(/^#+/)[0].length;
  const resto = linhas.slice(inicio + 1);
  const fim = resto.findIndex((l) => /^#+ /.test(l) && l.match(/^#+/)[0].length <= nivel);
  return resto.slice(0, fim < 0 ? undefined : fim).join("\n");
}

export function tabelas(texto) {
  const saida = [];
  let atual = null;
  for (const linha of texto.split("\n")) {
    if (!linha.startsWith("|")) { atual = null; continue; }
    const c = celulas(linha);
    if (!atual) { atual = { cabecalho: c, linhas: [] }; saida.push(atual); continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    atual.linhas.push(c);
  }
  return saida;
}

function ciclo(arestas) {
  const mapa = new Map();
  for (const [a, b] of arestas) mapa.set(a, [...(mapa.get(a) ?? []), b]);
  const estado = new Map();
  const visitar = (no) => {
    if (estado.get(no) === "aberto") return true;
    if (estado.get(no) === "fechado") return false;
    estado.set(no, "aberto");
    const achou = (mapa.get(no) ?? []).some(visitar);
    estado.set(no, "fechado");
    return achou;
  };
  return [...mapa.keys()].some(visitar);
}

export function conferir(texto) {
  const erros = [];
  const semCodigo = texto.replace(/```[\s\S]*?```/g, "");

  const titulos = [...semCodigo.matchAll(/^#{2,5} (\d+(?:\.\d+)*)\.? /gm)].map((m) => m[1]);
  const existentes = new Set(titulos);
  if (existentes.size !== titulos.length) erros.push("há número de seção repetido");
  for (const [, ref] of semCodigo.matchAll(/§(\d+(?:\.\d+)*)/g)) {
    if (!existentes.has(ref)) erros.push(`referência quebrada: §${ref}`);
  }

  const definidos = new Map();
  const registrar = (id, linha) => {
    if (definidos.has(id)) erros.push(`${id} definido mais de uma vez`);
    definidos.set(id, linha);
  };
  const temPortao = (celula) => PORTOES.some((p) => celula.includes(p)) || /^(Todos|Cada portão)/.test(celula);
  const linhasDe = (numero, prefixo, colunas) => {
    const linhas = tabelas(secao(semCodigo, numero)).flatMap((t) => t.linhas).filter((l) => l[0].startsWith(prefixo));
    for (const l of linhas) {
      registrar(l[0], l);
      if (l.length !== colunas || l.some((c) => !c)) erros.push(`${l[0]} incompleto`);
    }
    return linhas;
  };
  const rq = linhasDe("28.2", "RQ-", 6);
  const adv = linhasDe("28.3", "ADV-", 6);
  const nf = linhasDe("29", "NF-", 5);
  const riscos = linhasDe("25", "R-", 7);
  for (const l of [...rq, ...adv]) {
    if (!temPortao(l[4])) erros.push(`${l[0]} sem portão válido`);
    const prioridade = l[0].startsWith("RQ") ? l[3] : l[5];
    if (!["MUST", "SHOULD", "COULD"].includes(prioridade)) erros.push(`${l[0]} com prioridade inválida`);
  }
  for (const l of nf) if (!temPortao(l[4])) erros.push(`${l[0]} sem portão válido`);

  const existe = (id) => definidos.has(id) || ["a", "b", "c"].some((s) => definidos.has(id + s));
  for (const [id] of semCodigo.matchAll(/\b(?:RQ|ADV|NF)-\d+[a-c]?\b/g)) {
    if (!existe(id)) erros.push(`identificador sem definição: ${id}`);
  }
  for (const [p] of semCodigo.matchAll(/\bG-(?:(?:APP|WEB|ESC|LOCAL)-\d|[A-Z]{3,}\b(?!-)|TV\b)/g)) {
    if (!PORTOES.includes(p)) erros.push(`portão desconhecido: ${p}`);
  }

  const motores = secao(texto, "6.2");
  const arestas = [...motores.matchAll(/(M\d\d)(?:\[[^\]]*\])? *--> *(M\d\d)/g)].map((m) => [m[1], m[2]]);
  const nivel = new Map();
  for (const l of tabelas(motores).flatMap((t) => t.linhas)) {
    for (const [m] of (l[1] ?? "").matchAll(/M\d\d/g)) nivel.set(m, Number(l[0]));
  }
  if (nivel.size !== 17) erros.push(`esperados 17 motores com nível, há ${nivel.size}`);
  if (!arestas.length || ciclo(arestas)) erros.push("dependência entre motores ausente ou com ciclo");
  for (const [a, b] of arestas) {
    if (!(nivel.get(a) > nivel.get(b))) erros.push(`dependência fora de nível: ${a} -> ${b}`);
  }

  const ritos = [...semCodigo.matchAll(/^#### (TV-\d\d) /gm)].map((m) => m[1]);
  for (const id of ritos) {
    const corpo = semCodigo.split(new RegExp(`^#### ${id} .*$`, "m"))[1].split(/^#{2,4} /m)[0];
    const campos = new Map(tabelas(corpo).flatMap((t) => t.linhas).map((l) => [l[0], l[1]]));
    for (const c of CAMPOS_RITO) if (!campos.get(c)) erros.push(`${id} sem "${c}"`);
  }

  const quadros = tabelas(secao(semCodigo, "17.6")).filter((t) => t.cabecalho[0] === "Área");
  const itens = quadros.reduce((n, t) => n + t.cabecalho.length - 1, 0);
  const nomes = quadros.map((t) => t.linhas.map((l) => l[0]).join("|"));
  if (itens !== 15) erros.push(`a matriz de áreas tem ${itens} itens, não 15`);
  if (new Set(nomes).size !== 1) erros.push("os quadros de áreas não têm as mesmas áreas");
  for (const t of quadros) {
    for (const l of t.linhas) {
      if (l.length !== t.cabecalho.length || l.some((c) => !c)) erros.push(`área incompleta: ${l[0]}`);
    }
  }

  const rastro = tabelas(secao(semCodigo, "38")).flatMap((t) => t.linhas);
  for (const l of rastro) {
    if (!/(RQ|ADV|NF)-\d|G-AREA/.test(l[3] ?? "")) erros.push(`item sem requisito: ${l[1]}`);
  }

  texto.split("\n").forEach((l, i) => {
    if (HISTORICO.test(l)) erros.push(`histórico no plano, linha ${i + 1}`);
  });

  const contagem = {
    motores: nivel.size, setas: arestas.length, rq: rq.length,
    rqMust: rq.filter((l) => l[3] === "MUST").length, adv: adv.length,
    advMust: adv.filter((l) => l[5] === "MUST").length, nf: nf.length, riscos: riscos.length,
    ritos: ritos.length, areas: quadros[0]?.linhas.length ?? 0, rastro: rastro.length,
  };
  const declarado = new Map(tabelas(secao(semCodigo, "39.1")).flatMap((t) => t.linhas).map((l) => [l[0], (l[1].match(/\d+/g) ?? []).map(Number)]));
  const bate = (nome, ...valores) => {
    const d = declarado.get(nome) ?? [];
    if (valores.some((v, i) => d[i] !== v)) erros.push(`§39.1 declara "${nome}" = ${d.join(", ") || "nada"}, mas há ${valores.join(", ")}`);
  };
  bate("Motores com dono de dado, contrato e nível", contagem.motores);
  bate("Dependência entre motores", contagem.setas);
  bate("Requisitos funcionais RQ", contagem.rq, contagem.rqMust);
  bate("Metas de paridade e diferencial ADV", contagem.adv, contagem.advMust);
  bate("Requisitos não funcionais NF", contagem.nf);
  bate("Ritos do Tribunal Virtual", contagem.ritos);
  bate("Áreas do Direito", contagem.areas);
  bate("Riscos", contagem.riscos);
  bate("Itens pedidos rastreados", contagem.rastro);

  return { erros: [...new Set(erros)], contagem };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const caminho = process.argv[2]
    ?? fileURLToPath(new URL("../../docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md", import.meta.url));
  const { erros, contagem } = conferir(readFileSync(caminho, "utf8").replaceAll("\r\n", "\n"));
  console.log(JSON.stringify(contagem));
  if (erros.length) {
    console.error(erros.map((e) => `- ${e}`).join("\n"));
    process.exitCode = 1;
  } else console.log("Plano completo e coerente.");
}
