import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function avaliarSarif(documento) {
  if (documento?.version !== "2.1.0" || !Array.isArray(documento.runs) || !documento.runs.length) {
    throw new Error("SARIF inválido.");
  }
  let bloqueios = 0;
  for (const run of documento.runs) {
    if (run?.tool?.driver?.name !== "CodeQL" || !Array.isArray(run.results)) {
      throw new Error("Execução CodeQL ausente ou inválida.");
    }
    if (run.invocations?.some((invocation) => invocation.executionSuccessful === false)) {
      throw new Error("Análise CodeQL incompleta.");
    }
    const rules = run.tool.driver.rules ?? [];
    for (const result of run.results) {
      const rule = rules.find((candidate) => candidate.id === result.ruleId);
      const severity = Number(rule?.properties?.["security-severity"]);
      // NF-13 bloqueia risco de segurança alto/crítico. Achados CodeQL sem
      // security-severity são avisos de qualidade ou correção e não devem ser
      // convertidos em um bloqueio de segurança por ausência de classificação.
      if (Number.isFinite(severity) && severity >= 7) bloqueios += 1;
    }
  }
  return { aprovado: bloqueios === 0, bloqueios };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) throw new Error("Uso inválido.");
    const resultado = avaliarSarif(JSON.parse(await readFile(process.argv[2], "utf8")));
    console.log(JSON.stringify(resultado));
    if (!resultado.aprovado) process.exitCode = 1;
  } catch {
    console.error("SARIF ausente, inválido ou incompleto.");
    process.exitCode = 1;
  }
}
