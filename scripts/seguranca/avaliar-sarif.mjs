import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

export function avaliarSarif(documento) {
  if (documento?.version !== "2.1.0" || !Array.isArray(documento.runs) || !documento.runs.length)
    throw Error("SARIF inválido.");
  let bloqueios = 0;
  for (const run of documento.runs) {
    if (run?.tool?.driver?.name !== "CodeQL" || !Array.isArray(run.results))
      throw Error("Execução CodeQL ausente ou inválida.");
    if (run.invocations?.some(i => i.executionSuccessful === false))
      throw Error("Análise incompleta.");
    const rules = run.tool.driver.rules ?? [];
    for (const resultado of run.results) {
      const regra = rules.find(r => r.id === resultado.ruleId);
      const bruto = regra?.properties?.["security-severity"];
      const nota = bruto === undefined ? NaN : Number(bruto);
      const nivel = resultado.level ?? regra?.defaultConfiguration?.level ?? "warning";
      if (Number.isFinite(nota) ? nota >= 7 : nivel !== "note" && nivel !== "none") bloqueios++;
    }
  }
  return { aprovado: bloqueios === 0, bloqueios };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) throw Error();
    const resultado = avaliarSarif(JSON.parse(await fs.readFile(process.argv[2], "utf8")));
    console.log(JSON.stringify(resultado));
    if (!resultado.aprovado) process.exitCode = 1;
  } catch {
    console.error("SARIF ausente, inválido ou incompleto.");
    process.exitCode = 1;
  }
}
