import { aprovacoesDoDono } from "./aprovacoes-denominador.mjs";
import { mustAnteriores, conferirInterfaceAnterior, conferirContratosInterface, resumoMudanca } from "./must-anteriores.mjs";
import { lerProvaCi, verificarCi, clienteGitHub } from "./evidencia-ci.mjs";
import { readFileSync } from "node:fs";
import { lerRevisaoManual, autenticarRevisoesManuais, temRevisaoAutenticada } from "./revisao-manual-autenticada.mjs";
import { pathToFileURL } from "node:url";

export const colunas = ["id","requisito","motor","prioridade","portao","estado","nivel_ci","sha","evidencia","data","teste","persona","ambiente","resultado_esperado","bloqueio"];

export function lerCsv(texto) {
  const linhas = [];
  let linha = [], campo = "", aspas = false, fechado = false;
  texto = texto.replace(/^\uFEFF/, "");
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') { aspas = false; fechado = true; }
      else campo += c;
    } else if (c === '"' && !campo && !fechado) aspas = true;
    else if (c === "," || c === "\n" || c === "\r") {
      linha.push(campo); campo = ""; fechado = false;
      if (c !== ",") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        linhas.push(linha); linha = [];
      }
    } else {
      if (fechado || c === '"') throw new Error("CSV malformado");
      campo += c;
    }
  }
  if (aspas) throw new Error("CSV com aspas não encerradas");
  if (campo || fechado || linha.length) linhas.push([...linha, campo]);
  return linhas;
}

export function provaManualInterface(r, base = process.cwd()) {
  try { lerRevisaoManual(r, base); return true; } catch { return false; }
}

export function conferir(texto, { base = process.cwd(), revisoesAutenticadas, aprovacoesVerificadas = new Set() } = {}) {
  const [cabecalho, ...linhas] = lerCsv(texto);
  const erros = [], ids = new Set(), porPortao = new Map(), registros = linhas.filter(v => v.length === cabecalho.length).map(v => Object.fromEntries(cabecalho.map((c,j) => [c,v[j]])));
  if (!cabecalho || colunas.some(c => !cabecalho.includes(c)) ||
      new Set(cabecalho).size !== cabecalho.length) return { erros: ["Cabeçalho inválido"], porPortao };
  const estados = new Set(["CI_VERIFIED","PASS","LOCAL_VERIFIED","STATIC_VERIFIED","PARTIAL","NAO_VERIFICADO","BLOQUEADO_POR_BACKEND","BLOQUEADO_POR_DONO"]);
  const portoes = new Set(["G-WEB-1","G-WEB-2","G-WEB-3","G-DESK","G-LOCAL-1","G-LOCAL-2","PILOTO","FECHAMENTO_PILOTO","G-NUVEM","G-MOB","G-ESC-1","G-ESC-2","G-TV","G-AREA","G-CONS","G-TREINO","G-EMP","POS_PILOTO"]);
  for (const [i, valores] of linhas.entries()) {
    if (valores.length !== cabecalho.length) { erros.push(`Linha ${i+2}: quantidade de campos`); continue; }
    const r = Object.fromEntries(cabecalho.map((c,j) => [c,valores[j]]));
    const falha = msg => erros.push(`${r.id || i+2}: ${msg}`);
    if (!r.id || ids.has(r.id)) falha("ID vazio ou repetido");
    ids.add(r.id);
    if (!["MUST","SHOULD","COULD"].includes(r.prioridade)) falha("prioridade inválida");
    if (!portoes.has(r.portao)) falha("portão inválido");
    if (!conferirPertinencia(r, { registros, aprovacoesVerificadas })) falha("classificação sem justificativa de escopo");
    if (!estados.has(r.estado)) falha("estado inválido");
    for (const c of ["requisito","motor","teste","persona","ambiente","resultado_esperado"]) if (!r[c].trim()) falha(`${c} vazio`);
    if (r.sha && !/^[a-f0-9]{40}$/i.test(r.sha)) falha("SHA deve ser completo");
    if (r.data && (!/^\d{4}-\d{2}-\d{2}$/.test(r.data) || Number.isNaN(Date.parse(r.data)) || new Date(r.data).toISOString().slice(0,10) !== r.data)) falha("data inválida");
    if (r.estado === "CI_VERIFIED") {
      try { lerProvaCi(r); } catch (erro) { falha(erro.message); }
      if (!["branch","portao"].includes(r.nivel_ci)) falha("CI exige nível");
    } else if (r.nivel_ci) falha("nível CI indevido");
    const manualAutenticado = r.estado === "PASS" && provaManualInterface(r, base)
      && temRevisaoAutenticada(revisoesAutenticadas, r);
    if (r.estado === "PASS" && !manualAutenticado) falha("PASS exige documento íntegro e revisão autenticada do dono");
    if (r.portao && r.prioridade === "MUST") {
      const n = porPortao.get(r.portao) ?? { total: 0, verificados: 0 };
      n.total++;
      if (r.estado === "CI_VERIFIED" || manualAutenticado) n.verificados++;
      porPortao.set(r.portao,n);
    }
  }
  if (!linhas.length) erros.push("Matriz vazia");
  for (const id of conferirContratosInterface(registros, aprovacoesVerificadas)) erros.push(id + ": contrato de interface sem referência ou aprovação");
  for (const id of conferirInterfaceAnterior(registros, undefined, aprovacoesVerificadas)) erros.push(id + ": MUST anterior ausente ou alterado");
  return { erros, porPortao };
}

// Classificação por grupo, com referência ao recorte do Plano Mestre (§32).
// Uma linha verificada não equivale à aprovação humana ou integrada do portão.
export const gruposPortoes = {
  "FE-01": ["G-WEB-1", "Build e qualidade da base Web sustentam a interface."],
  "FE-03": ["G-WEB-1", "Cliente comum e validação de respostas são contratos da interface."],
  "FE-04": ["G-WEB-1", "Barreira de sessão e apresentação autenticada precedem integração."],
  "FE-05": ["G-WEB-1", "Contrato de apresentação do detalhe do caso."],
  "FE-06": ["G-WEB-1", "Fronteira de envio e estados do inventário na interface."],
  "FE-07": ["G-WEB-1", "Apresentação da matriz e dos estados do validador."],
  "FE-08": ["G-WEB-1", "Contrato de apresentação do debate."],
  "FE-09": ["G-WEB-1", "Contrato de apresentação de minutas."],
  "FE-10": ["G-WEB-1", "Apresentação da fila e da decisão humana."],
  "FE-11": ["G-WEB-1", "Apresentação e exportação da trilha de auditoria."],
  "FE-12": ["G-WEB-1", "Fronteira e estados da administração na interface."],
  "FE-13": ["FECHAMENTO_PILOTO", "Site público e acessibilidade exigem jornada visual integrada."],
  "FE-14": ["G-NUVEM", "Acesso e superfícies herdadas dependem do recorte de nuvem."],
  "FE-15": ["G-MOB", "Sessão e conectividade do aplicativo móvel."],
  "FE-16": ["G-WEB-1", "Evita apresentar operações legadas como disponíveis na interface."],
  "FE-17": ["G-WEB-1", "Estados e limites de Central Documental e Portal na interface."],
  "FE-20": ["FECHAMENTO_PILOTO", "Validação visual e estrutural transversal dos clientes."],
  "FE-31": ["G-WEB-1", "Apresentação segura das falhas de entrada."],
  "FE-36": ["G-NUVEM", "Preparação dos contratos de integração Google."],
  "F1-10": ["G-WEB-2", "Autorização do portal no servidor integra o recorte do piloto."],
  "F1-11": ["G-WEB-2", "Ciclo de acesso e publicação do portal exigem backend."],
  "F1-12": ["G-WEB-2", "Contrato de paginação e erros do portal integrado."],
  "F1-13": ["G-WEB-2", "Resiliência e navegação do portal integrado."],
  "F1-14": ["G-WEB-2", "Recuperação e portal autenticado no ambiente integrado."],
  "F2-01": ["G-WEB-2", "Inventário de autos depende do contrato do servidor."],
  "F2-02": ["G-WEB-2", "Envio retomável e interface dependem do contrato integrado."],
  "F2-03": ["G-WEB-2", "Armazenamento de autos depende do serviço integrado."],
  "F2-04": ["G-WEB-2", "Quotas e reconciliação pertencem ao serviço integrado."],
};
export const excecoesPortoes = {
  "FE-10-08": ["G-WEB-2", "Estado da fila depende das respostas reais do serviço."],
};
export function conferirPertinencia(r, { registros = [], aprovacoesVerificadas = new Set() } = {}) {
  const anterior = mustAnteriores("interface").find(a => a.id === r.id);
  if (anterior && aprovacoesVerificadas.has(r.id + ":" + resumoMudanca(mustAnteriores("interface"), registros, r.id)))
    return "Alteração aprovada pelo proprietário para este contrato.";
  if (anterior && r.prioridade === "MUST" && r.portao === anterior.portao)
    return "Obrigação anterior mantida por decisão do proprietário até revisão.";
  const grupo = excecoesPortoes[r.id] ?? gruposPortoes[r.id.match(/^(FE-\d+|F\d+-\d+)/)?.[1]];
  return grupo && r.portao === grupo[0] ? grupo[1] : null;
}

export async function verificarManuais(texto, { base = process.cwd(), consultar } = {}) {
  const [cabecalho, ...linhas] = lerCsv(texto);
  const registros = linhas.map(valores => Object.fromEntries(cabecalho.map((c,j) => [c,valores[j]])));
  return autenticarRevisoesManuais(registros, { base, consultar });
}

export async function verificarCis(texto, opcoes) {
  const [cabecalho, ...linhas] = lerCsv(texto);
  for (const valores of linhas) {
    const r = Object.fromEntries(cabecalho.map((c,j) => [c,valores[j]]));
    if (r.estado === "CI_VERIFIED") await verificarCi(r, opcoes);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const texto = readFileSync("docs/frontend/ACEITE.csv","utf8");
    const [cabecalho, ...linhas] = lerCsv(texto);
    const estados = linhas.map(l => l[cabecalho.indexOf("estado")]);
    const consultar = estados.some(e => ["PASS", "CI_VERIFIED"].includes(e))
      ? clienteGitHub(process.env.GITHUB_TOKEN) : undefined;
    const revisoesAutenticadas = await verificarManuais(texto, { consultar });
    const registro = readFileSync("docs/checkpoints/CHECKPOINT.md", "utf8");
    const head = (await import("node:child_process")).execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const aprovacoesVerificadas = await aprovacoesDoDono(registro, head,
      process.env.GITHUB_TOKEN ? clienteGitHub(process.env.GITHUB_TOKEN) : undefined);
    const { erros, porPortao } = conferir(texto, { revisoesAutenticadas, aprovacoesVerificadas });
    if (erros.length) throw new Error(erros.join("\n"));
    await verificarCis(texto, { consultar, branchEsperada: process.env.CI_BRANCH_ESPERADA });
    for (const [portao,n] of porPortao) console.log(portao, n, "Classificação de escopo, sem aprovação do portão");
  } catch (erro) { console.error(erro.message); process.exitCode = 1; }
}
