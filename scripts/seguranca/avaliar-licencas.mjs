import { readFile } from "node:fs/promises";
import { validarLicenca } from "./licencas.mjs";
import { gerarInventario } from "./inventario.mjs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Lista conservadora para distribuição. Qualquer outra licença exige análise.
const permitidas = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Unlicense", "CC0-1.0", "Zlib", "Python-2.0"]);

// Revisões manuais vinculam a declaração ao lock e à identidade exata.
// A referência deve apontar para a evidência revisada no repositório.
export function avaliarLicencas(inventario, revisoes = []) {
  if (!Array.isArray(revisoes)) throw Error("Revisões inválidas.");
  const indice = new Map();
  for (const r of revisoes) {
    if (!r || !/^[a-f0-9]{64}$/.test(r.lockSha256) || typeof r.fonte !== "string" ||
        typeof r.nome !== "string" || typeof r.versao !== "string" ||
        !validarLicenca(r.licenca) || typeof r.evidencia !== "string" ||
        !/^docs\/f0\/[a-zA-Z0-9_.\/-]+\.md#[a-zA-Z0-9_-]+$/.test(r.evidencia) ||
        r.evidencia.includes("..")) throw Error("Revisão inválida.");
    const chave = JSON.stringify([r.fonte, r.lockSha256, r.nome, r.versao]);
    if (indice.has(chave)) throw Error("Revisão duplicada.");
    indice.set(chave, r.licenca);
  }
  if (inventario?.formato !== "dz23-inventario-lockfiles" || inventario.versao !== 1 ||
      !Array.isArray(inventario.fontes) || !inventario.fontes.length) throw Error("Inventário inválido.");
  const bloqueios = [];
  for (const fonte of inventario.fontes) {
    if (!fonte || typeof fonte.id !== "string" || !Array.isArray(fonte.componentes) ||
        !fonte.componentes.length) throw Error("Fonte inválida ou vazia.");
    for (const item of fonte.componentes) {
      if (!item || typeof item.nome !== "string" || typeof item.versao !== "string") throw Error("Componente inválido.");
      const declarada = item.licenca?.estado === "DECLARADA" && validarLicenca(item.licenca.valor);
      const revisada = indice.get(JSON.stringify([fonte.id, fonte.sha256, item.nome, item.versao]));
      if (declarada && revisada && declarada !== revisada) throw Error("Revisão divergente.");
      const valor = declarada || revisada;
      // Todas as alternativas devem ser permitidas. Expressões complexas ficam bloqueadas.
      if (!valor || !valor.split(/ (?:OR|AND) /).every(id => permitidas.has(id))) {
        bloqueios.push({ fonte: fonte.id, nome: item.nome, versao: item.versao,
          motivo: valor ? "LICENCA_NAO_PERMITIDA" : "LICENCA_NAO_VERIFICADA" });
      }
    }
  }
  return { aprovado: bloqueios.length === 0, bloqueios };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 2) throw Error("Argumentos inválidos.");
    const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const revisoes = JSON.parse(await readFile(path.join(raiz, "scripts/seguranca/licencas-revisadas.json"), "utf8"));
    const resultado = avaliarLicencas(await gerarInventario(raiz), revisoes);
    console.log(JSON.stringify({ aprovado: resultado.aprovado, bloqueios: resultado.bloqueios.length }));
    if (!resultado.aprovado) process.exitCode = 1;
  } catch {
    console.error("Falha ao avaliar licenças.");
    process.exitCode = 1;
  }
}
