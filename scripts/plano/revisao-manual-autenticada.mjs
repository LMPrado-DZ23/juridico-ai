import { readFileSync, realpathSync, statSync } from "node:fs";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { createHash } from "node:crypto";
import { dataValida, repositorioEsperado } from "./evidencia-ci.mjs";

// Conta GitHub autorizada do proprietário deste repositório.
export const donoRevisao = "LMPrado-DZ23";
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
// A aprovacao corresponde ao contrato exato da linha, inclusive seus criterios.
export const hashContrato = r => hash(JSON.stringify([
  "id", "requisito", "motor", "prioridade", "portao", "teste", "persona",
  "ambiente", "resultado_esperado", "criterio_aceite", "origem_plano"
].map(c => r[c] ?? "")));

const inteiro = n => Number.isSafeInteger(n) && n > 0;
const igual = (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase();

export function lerRevisaoManual(r, base) {
  if (!dataValida(r.data) || !/^[a-f0-9]{40}$/i.test(r.sha ?? "") ||
      typeof r.id !== "string" || !r.id || typeof r.portao !== "string" || !r.portao)
    throw Error("Linha de revisão inválida");
  const p = JSON.parse(r.evidencia);
  if (!p || typeof p.referencia !== "string" || !p.referencia.trim() ||
      isAbsolute(p.referencia) || !/^[a-f0-9]{64}$/i.test(p.sha256 ?? "") ||
      !igual(p.revisor, donoRevisao) || p.resultado !== "aprovado" ||
      !inteiro(p.pr) || !inteiro(p.revisao)) throw Error("Referência de revisão inválida");
  const raiz = realpathSync(base);
  const arquivo = realpathSync(resolve(raiz, p.referencia));
  const rel = relative(raiz, arquivo);
  if (!rel || rel === ".." || rel.startsWith(".." + sep) ||
      isAbsolute(rel) || !statSync(arquivo).isFile()) throw Error("Documento fora da raiz");
  const bytes = readFileSync(arquivo);
  if (hash(bytes) !== p.sha256.toLowerCase()) throw Error("Hash do documento divergente");
  const doc = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (!doc || doc.id !== r.id || doc.portao !== r.portao || doc.sha !== r.sha ||
      doc.data !== r.data || doc.contratoSha256 !== hashContrato(r) || !igual(doc.revisor, donoRevisao) || doc.resultado !== "aprovado")
    throw Error("Documento não corresponde à linha");
  return p;
}

// O corpo da revisão do PR deve conter esta linha literal.
export function marcadorRevisao(r, sha256) {
  return "DZ23-PC10 " + JSON.stringify({ id: r.id, portao: r.portao, sha: r.sha, sha256: sha256.toLowerCase(), contratoSha256: hashContrato(r) });
}

export const chaveRevisao = r => JSON.stringify([r.id, r.portao, r.sha, r.data, r.evidencia, hashContrato(r)]);

export async function verificarRevisaoManual(r, { base, consultar } = {}) {
  const p = lerRevisaoManual(r, base);
  if (typeof consultar !== "function") throw Error("Consulta autenticada ao GitHub obrigatória");
  const prefixo = "/repos/" + repositorioEsperado;
  const repositorio = await consultar(prefixo);
  if (!igual(repositorio?.full_name, repositorioEsperado) ||
      !igual(repositorio.owner?.login, donoRevisao) || repositorio.owner?.type !== "User" ||
      !inteiro(repositorio.owner?.id)) throw Error("Proprietário do repositório não confirmado");
  const pr = await consultar(prefixo + "/pulls/" + p.pr);
  if (pr?.number !== p.pr || !igual(pr.base?.repo?.full_name, repositorioEsperado) ||
      !igual(pr.head?.repo?.full_name, repositorioEsperado) || !igual(pr.head?.sha, r.sha))
    throw Error("PR não corresponde ao repositório e commit");
  const revisao = await consultar(prefixo + "/pulls/" + p.pr + "/reviews/" + p.revisao);
  if (revisao?.id !== p.revisao || !igual(revisao.user?.login, donoRevisao) ||
      revisao.user?.id !== repositorio.owner.id ||
      revisao.state !== "APPROVED" || !igual(revisao.commit_id, r.sha) ||
      typeof revisao.body !== "string" ||
      !revisao.body.split(/\r?\n/).includes(marcadorRevisao(r, p.sha256)) ||
      typeof revisao.submitted_at !== "string" || revisao.submitted_at.slice(0, 10) !== r.data)
    throw Error("Revisão autenticada do dono ausente ou divergente");
  // A aprovação não pode ter sido substituída por outra decisão do dono.
  let ultima;
  for (let pagina = 1; pagina <= 100; pagina++) {
    const lista = await consultar(prefixo + "/pulls/" + p.pr + "/reviews?per_page=100&page=" + pagina);
    if (!Array.isArray(lista)) throw Error("Lista de revisões inválida");
    for (const item of lista) {
      if (igual(item.user?.login, donoRevisao) &&
          ["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(item.state)) ultima = item;
    }
    if (lista.length < 100) {
      if (ultima?.id !== p.revisao || ultima.state !== "APPROVED")
        throw Error("Aprovação substituída ou dispensada");
      return chaveRevisao(r);
    }
  }
  throw Error("Histórico de revisões excedeu o limite");

}

// Somente uma consulta concluída emite a comprovação aceita pelos verificadores síncronos.
const comprovacoes = new WeakMap();

export async function autenticarRevisoesManuais(linhas, opcoes) {
  const chaves = new Set();
  for (const r of linhas) {
    if (["PASS", "NAO_APLICAVEL"].includes(r.estado)) chaves.add(await verificarRevisaoManual(r, opcoes));
  }
  const comprovacao = Object.freeze({});
  comprovacoes.set(comprovacao, chaves);
  return comprovacao;
}

export function temRevisaoAutenticada(comprovacao, r) {
  return comprovacao !== null && typeof comprovacao === "object" &&
    comprovacoes.get(comprovacao)?.has(chaveRevisao(r)) === true;
}
