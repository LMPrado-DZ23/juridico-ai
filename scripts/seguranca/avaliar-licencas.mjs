import { gerarInventario } from "./inventario.mjs";
import { expressaoPermitida } from "./licencas.mjs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const permitidas = new Set([
  "MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC",
    "MPL-2.0", "Zlib", "Python-2.0", "CC0-1.0", "Unlicense",
    "BSD", "ISC", "0BSD", "MIT-0", "MIT-CMU", "PSF-2.0",
    "BlueOak-1.0.0", "CC-BY-4.0",
]);

export function avaliarLicencas(inventario) {
  if (inventario?.formato !== "dz23-inventario-lockfiles" || inventario.versao !== 1 ||
      !Array.isArray(inventario.fontes) || !inventario.fontes.length) {
    throw new Error("Inventário inválido.");
  }
  const bloqueios = [];
  for (const fonte of inventario.fontes) {
    for (const componente of fonte.componentes ?? []) {
      const valor = componente.licenca?.estado === "DECLARADA" ? componente.licenca.valor : null;
      const avaliacao = typeof valor === "string"
        ? expressaoPermitida(valor, permitidas) : { status: "DESCONHECIDA" };
      if (avaliacao.status !== "PERMITIDA") {
        bloqueios.push({ fonte: fonte.id, nome: componente.nome, versao: componente.versao,
          motivo: avaliacao.status === "BLOQUEADA" ? "LICENCA_NAO_PERMITIDA" : "LICENCA_NAO_VERIFICADA" });
      }
    }
  }
  return { aprovado: bloqueios.length === 0, bloqueios };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const resultado = avaliarLicencas(await gerarInventario(raiz));
    console.log(JSON.stringify({ aprovado: resultado.aprovado, bloqueios: resultado.bloqueios.length }));
    if (!resultado.aprovado) process.exitCode = 1;
  } catch {
    console.error("Falha ao avaliar licenças.");
    process.exitCode = 1;
  }
}
