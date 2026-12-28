import { lerProvaCi, verificarPassManual, verificarCi, clienteGitHub } from "./evidencia-ci.mjs";
import { readFileSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, relative, isAbsolute } from "node:path";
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
  try {
    if (!verificarPassManual(r) || !/^[a-f0-9]{40}$/i.test(r.sha ?? "")) return false;
    const p = JSON.parse(r.evidencia);
    if (isAbsolute(p.referencia) || !/^[a-f0-9]{64}$/i.test(p.sha256 ?? "")) return false;
    const raiz = realpathSync(base), arquivo = realpathSync(resolve(raiz, p.referencia));
    const caminho = relative(raiz, arquivo);
    if (!caminho || caminho.startsWith("..") || isAbsolute(caminho)) return false;
    const bytes = readFileSync(arquivo);
    if (createHash("sha256").update(bytes).digest("hex") !== p.sha256.toLowerCase()) return false;
    const doc = JSON.parse(bytes.toString("utf8"));
    return doc.id === r.id && doc.portao === r.portao && doc.sha === r.sha &&
      doc.data === r.data && doc.revisor === p.revisor && doc.resultado === "aprovado";
  } catch { return false; }
}

export function conferir(texto, { base = process.cwd() } = {}) {
  const [cabecalho, ...linhas] = lerCsv(texto);
  const erros = [], ids = new Set(), porPortao = new Map();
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
    if (!conferirPertinencia(r)) falha("classificação sem justificativa de escopo");
    if (!estados.has(r.estado)) falha("estado inválido");
    for (const c of ["requisito","motor","teste","persona","ambiente","resultado_esperado"]) if (!r[c].trim()) falha(`${c} vazio`);
    if (r.sha && !/^[a-f0-9]{40}$/i.test(r.sha)) falha("SHA deve ser completo");
    if (r.data && (!/^\d{4}-\d{2}-\d{2}$/.test(r.data) || Number.isNaN(Date.parse(r.data)) || new Date(r.data).toISOString().slice(0,10) !== r.data)) falha("data inválida");
    if (r.estado === "CI_VERIFIED") {
      try { lerProvaCi(r); } catch (erro) { falha(erro.message); }
      if (!["branch","portao"].includes(r.nivel_ci)) falha("CI exige nível");
    } else if (r.nivel_ci) falha("nível CI indevido");
    if (r.estado === "PASS" && !provaManualInterface(r, base)) falha("PASS exige data, revisor identific�vel e refer�ncia de revis�o manual");
    if (r.portao && r.prioridade === "MUST") {
      const n = porPortao.get(r.portao) ?? { total: 0, verificados: 0 };
      n.total++;
      if (["CI_VERIFIED","PASS"].includes(r.estado)) n.verificados++;
      porPortao.set(r.portao,n);
    }
  }
  if (!linhas.length) erros.push("Matriz vazia");
  return { erros, porPortao };
}

// Classifica��o por grupo, com refer�ncia ao recorte do Plano Mestre (�32).
// Uma linha verificada n�o equivale � aprova��o humana ou integrada do port�o.
export const gruposPortoes = {
  "FE-01": ["G-WEB-1", "Build e qualidade da base Web sustentam a interface."],
  "FE-03": ["G-WEB-1", "Cliente comum e valida��o de respostas s�o contratos da interface."],
  "FE-04": ["G-WEB-1", "Barreira de sess�o e apresenta��o autenticada precedem integra��o."],
  "FE-05": ["G-WEB-1", "Contrato de apresenta��o do detalhe do caso."],
  "FE-06": ["G-WEB-1", "Fronteira de envio e estados do invent�rio na interface."],
  "FE-07": ["G-WEB-1", "Apresenta��o da matriz e dos estados do validador."],
  "FE-08": ["G-WEB-1", "Contrato de apresenta��o do debate."],
  "FE-09": ["G-WEB-1", "Contrato de apresenta��o de minutas."],
  "FE-10": ["G-WEB-1", "Apresenta��o da fila e da decis�o humana."],
  "FE-11": ["G-WEB-1", "Apresenta��o e exporta��o da trilha de auditoria."],
  "FE-12": ["G-WEB-1", "Fronteira e estados da administra��o na interface."],
  "FE-13": ["FECHAMENTO_PILOTO", "Site p�blico e acessibilidade exigem jornada visual integrada."],
  "FE-14": ["G-NUVEM", "Acesso e superf�cies herdadas dependem do recorte de nuvem."],
  "FE-15": ["G-MOB", "Sess�o e conectividade do aplicativo m�vel."],
  "FE-16": ["G-WEB-1", "Evita apresentar opera��es legadas como dispon�veis na interface."],
  "FE-17": ["G-WEB-1", "Estados e limites de Central Documental e Portal na interface."],
  "FE-20": ["FECHAMENTO_PILOTO", "Valida��o visual e estrutural transversal dos clientes."],
  "FE-31": ["G-WEB-1", "Apresenta��o segura das falhas de entrada."],
  "FE-36": ["G-NUVEM", "Prepara��o dos contratos de integra��o Google."],
  "F1-10": ["G-WEB-2", "Autoriza��o do portal no servidor integra o recorte do piloto."],
  "F1-11": ["G-WEB-2", "Ciclo de acesso e publica��o do portal exigem backend."],
  "F1-12": ["G-WEB-2", "Contrato de pagina��o e erros do portal integrado."],
  "F1-13": ["G-WEB-2", "Resili�ncia e navega��o do portal integrado."],
  "F1-14": ["G-WEB-2", "Recupera��o e portal autenticado no ambiente integrado."],
  "F2-01": ["G-WEB-2", "Invent�rio de autos depende do contrato do servidor."],
  "F2-02": ["G-WEB-2", "Envio retom�vel e interface dependem do contrato integrado."],
  "F2-03": ["G-WEB-2", "Armazenamento de autos depende do servi�o integrado."],
  "F2-04": ["G-WEB-2", "Quotas e reconcilia��o pertencem ao servi�o integrado."],
};
export const excecoesPortoes = {
  "FE-10-08": ["G-WEB-2", "Estado da fila depende das respostas reais do servi�o."],
};
export function conferirPertinencia(r) {
  const grupo = excecoesPortoes[r.id] ?? gruposPortoes[r.id.match(/^(FE-\d+|F\d+-\d+)/)?.[1]];
  return grupo && r.portao === grupo[0] ? grupo[1] : null;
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
    const { erros, porPortao } = conferir(texto);
    for (const [portao,n] of porPortao) console.log(portao, n, "Classifica��o de escopo, sem aprova��o do port�o");
    if (erros.length) throw new Error(erros.join("\n"));
    const [cabecalho, ...linhas] = lerCsv(texto);
    if (linhas.some(l => l[cabecalho.indexOf("estado")] === "CI_VERIFIED")) {
      const consultar = clienteGitHub(process.env.GITHUB_TOKEN);
      await verificarCis(texto, { consultar, branchEsperada: process.env.CI_BRANCH_ESPERADA });
    }
  } catch (erro) { console.error(erro.message); process.exitCode = 1; }
}
