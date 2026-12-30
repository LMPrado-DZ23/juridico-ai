// AP-10: calcula o indicador oficial sem transformar ausência de prova em sucesso.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const COLUNAS = [
  "id", "requisito", "motor", "prioridade", "portao", "estado",
  "nivel_ci", "sha", "evidencia", "data", "secao_origem",
];
const ESTADOS_VERIFICADOS = new Set(["PASS", "CI_VERIFIED"]);

function parseCsv(texto) {
  const linhas = [];
  let campos = [];
  let campo = "";
  let aspas = false;
  for (let i = 0; i < texto.length; i += 1) {
    const caractere = texto[i];
    if (caractere === '"' && aspas && texto[i + 1] === '"') {
      campo += '"';
      i += 1;
    } else if (caractere === '"' && aspas) {
      const proximo = texto[i + 1] ?? "";
      if (proximo && proximo !== "," && proximo !== "\n" && proximo !== "\r") {
        throw new Error("Aspas inválidas em campo CSV.");
      }
      aspas = false;
    } else if (caractere === '"' && !aspas) {
      if (campo) throw new Error("Aspas inválidas em campo CSV.");
      aspas = true;
    } else if (caractere === "," && !aspas) {
      campos.push(campo);
      campo = "";
    } else if ((caractere === "\n" || caractere === "\r") && !aspas) {
      if (caractere === "\r" && texto[i + 1] === "\n") i += 1;
      campos.push(campo);
      // Linha realmente vazia é permitida; uma linha de vírgulas é inválida
      // e deve chegar à validação de quantidade/ID, sem ser descartada.
      if (campos.length > 1 || campos[0]) linhas.push(campos);
      campos = [];
      campo = "";
    } else {
      campo += caractere;
    }
  }
  if (campo || campos.length) {
    campos.push(campo);
    linhas.push(campos);
  }
  if (aspas) throw new Error("Aspas não fechadas no final do arquivo.");
  if (!linhas.length || linhas[0].join("\0") !== COLUNAS.join("\0")) {
    throw new Error("Cabeçalho da matriz inválido.");
  }
  return linhas.slice(1).map((valores, numero) => {
    if (valores.length !== COLUNAS.length) {
      throw new Error(`Linha ${numero + 2}: quantidade de colunas inválida.`);
    }
    return Object.fromEntries(COLUNAS.map((coluna, indice) => [coluna, valores[indice]]));
  });
}

export function calcularProgresso(textoMatriz) {
  const registros = parseCsv(textoMatriz);
  const must = registros.filter((registro) => registro.prioridade === "MUST");
  if (!must.length) throw new Error("A matriz não contém requisito MUST.");
  const erros = [];
  const ids = new Set();
  for (const registro of registros) {
    if (!registro.id || ids.has(registro.id)) erros.push(`ID inválido ou duplicado: ${registro.id}`);
    ids.add(registro.id);
    if (ESTADOS_VERIFICADOS.has(registro.estado)
      && !/^[0-9a-f]{40}$/i.test(registro.sha)) {
      erros.push(`${registro.id}: estado ${registro.estado} exige SHA de 40 caracteres.`);
    }
    if (ESTADOS_VERIFICADOS.has(registro.estado) && !registro.evidencia.trim()) {
      erros.push(`${registro.id}: estado ${registro.estado} exige evidência preenchida.`);
    }
  }
  if (erros.length) throw new Error(erros.join("\n"));
  const verificados = must.filter((registro) => ESTADOS_VERIFICADOS.has(registro.estado));
  const motoresNaoDeclarados = must
    .filter((registro) => registro.motor === "NAO_DECLARADO")
    .map((registro) => registro.id);
  const percentual = Number(((verificados.length / must.length) * 100).toFixed(2));
  return {
    total_linhas: registros.length,
    must_total: must.length,
    must_verificados: verificados.length,
    percentual,
    formula: `${verificados.length}/${must.length} MUST`,
    must_motor_nao_declarado: motoresNaoDeclarados.length,
    ids_motor_nao_declarado: motoresNaoDeclarados,
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && !args[0].endsWith(".csv"))) {
    throw new Error("Uso: node scripts/plano/progresso-matriz.mjs [CAMINHO.csv]");
  }
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const arquivo = args[0] ? path.resolve(args[0]) : path.join(raiz, "docs", "MATRIZ_ACEITE.csv");
  console.log(JSON.stringify(calcularProgresso(fs.readFileSync(arquivo, "utf8"))));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
