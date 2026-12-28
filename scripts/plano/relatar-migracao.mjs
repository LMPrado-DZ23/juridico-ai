import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { comparar, lerCsv } from "./proteger-denominador.mjs";
import { gruposPortoes, excecoesPortoes } from "./conferir-matriz-interface.mjs";

// Relatorio de proposta. Nao concede aprovacao nem altera as matrizes.
const base = process.argv[process.argv.indexOf("--base") + 1];
if (!base || !/^[a-f0-9]{40}$/i.test(base)) throw Error("Informe --base com SHA completo");
const git = (...args) => execFileSync("git", args, { encoding:"utf8", maxBuffer:20_000_000 });
git("rev-parse", "--verify", base + "^{commit}");
const gate = r => (excecoesPortoes[r.id] ?? gruposPortoes[r.id.match(/^(FE-\d+|F\d+-\d+)/)?.[1]])?.[0] ?? null;
console.log("# Proposta de migracao do denominador\n\nBase: `" + base + "`. Sem aprovacao implicita.\n");
for (const arquivo of ["docs/MATRIZ_ACEITE.csv", "docs/frontend/ACEITE.csv"]) {
  const existe = git("ls-tree", "--name-only", base, "--", arquivo).trim();
  if (!existe) { console.log("## " + arquivo + "\n\nMatriz ausente na base.\n"); continue; }
  const antes = lerCsv(git("show", base + ":" + arquivo));
  const bytes = readFileSync(arquivo);
  console.log("SHA-256 da matriz proposta: " + createHash("sha256").update(bytes).digest("hex") + "\n");
  const depois = lerCsv(bytes.toString("utf8"));
  const resultado = comparar(antes, depois, { portaoInicial: arquivo.includes("frontend/") ? gate : () => null });
  const chave = r => r.id + " / " + r.portao;
  const linhasAntes = new Set(antes.map(chave)), linhasDepois = new Set(depois.map(chave));
  console.log("Linhas adicionadas (ID e portao): " + [...linhasDepois].filter(k => !linhasAntes.has(k)).sort().join(", ") + "\n");
  console.log("Linhas removidas (ID e portao): " + [...linhasAntes].filter(k => !linhasDepois.has(k)).sort().join(", ") + "\n");
  const idsAntes = new Set(antes.map(r => r.id)), idsDepois = new Set(depois.map(r => r.id));
  console.log("## " + arquivo + "\n");
  console.log("Linhas adicionadas por ID: " + [...idsDepois].filter(id => !idsAntes.has(id)).sort().join(", ") + "\n");
  console.log("Linhas removidas por ID: " + [...idsAntes].filter(id => !idsDepois.has(id)).sort().join(", ") + "\n");
  console.log("Alteracoes de MUST que exigem aprovacao e revisao\n");
  for (const a of resultado.alteracoes) {
    const resumo = linhas => [...new Set(linhas.filter(r => r.id === a.id)
      .map(r => r.prioridade + "/" + r.portao))].join(", ") || "ausente";
    console.log("- " + a.id + " | " + resumo(antes) + " -> " + resumo(depois) + " | " + a.resumo);
    for (const campo of ["requisito","criterio_aceite","resultado_esperado","teste","motor","persona"]) {
      const valores = linhas => [...new Set(linhas.filter(r => r.id === a.id).map(r => r[campo] ?? "").filter(Boolean))].sort();
      const antigo = valores(antes), novo = valores(depois);
      if (antigo.length && JSON.stringify(antigo) !== JSON.stringify(novo))
        console.log("  - " + campo + " | antes " + JSON.stringify(antigo) + " | depois " + JSON.stringify(novo));
    }
  }
  console.log("\nTotal de IDs MUST com alteracao material: " + resultado.alteracoes.length + "\n");
}
