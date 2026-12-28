import { repositorioEsperado } from "./evidencia-ci.mjs";

// A aprovação deve constar na review autenticada do dono no PR deste HEAD.
// Um registro local sozinho não autoriza nenhuma mudança.
export async function aprovacoesDoDono(registro, head, consultar) {
  const aprovadas = new Set();
  if (typeof consultar !== "function") return aprovadas;
  const linhas = [...registro.matchAll(/^DENOMINADOR_APROVADO ([\w-]+) ([a-f0-9]{64}) PR (\d+)$/gm)];
  for (const [, id, resumo, pr] of linhas) {
    const caminho = "/repos/" + repositorioEsperado + "/pulls/" + pr;
    const info = await consultar(caminho);
    if (info.head?.sha !== head || info.head?.repo?.full_name !== repositorioEsperado ||
        info.base?.repo?.full_name !== repositorioEsperado || info.base?.ref !== "fase/web" ||
        !info.head?.ref?.startsWith("fatia/")) continue;
    const reviews = await consultar(caminho + "/reviews?per_page=100");
    if (!Array.isArray(reviews) || reviews.length >= 100) continue;
    const doDono = reviews.filter(r => r.user?.login?.toLowerCase() === "lmprado-dz23" &&
      ["APPROVED","CHANGES_REQUESTED","DISMISSED"].includes(r.state))
      .sort((a,b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? "") || a.id-b.id);
    const ultima = doDono.at(-1);
    const linha = "DENOMINADOR_APROVADO " + id + " " + resumo + " PR " + pr;
    if (ultima?.state === "APPROVED" && ultima.commit_id === head &&
        (ultima.body ?? "").split(/\r?\n/).includes(linha)) aprovadas.add(id + ":" + resumo);
  }
  return aprovadas;
}
