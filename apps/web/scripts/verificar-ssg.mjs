import { readFile, readdir, access } from "node:fs/promises";
import { resolve, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const paginas = JSON.parse(await readFile(join(raiz, "ssg-pages.json"), "utf8"));
const titulos = {
  "/": "Várias IAs argumentam. O advogado decide.",
  "/areas-juridicas": "Uma plataforma para todo o setor jurídico.",
  "/precos": ["Preços em definição", "Planos e preços"],
  "/ajuda": "Central de ajuda",
  "/demo": "Demonstração ilustrativa",
  "/piloto": "Acesso ao piloto",
  "/privacidade": "Política de Privacidade",
  "/termos": "Termos de Uso",
};
const existe = async (arquivo) =>
  access(arquivo).then(
    () => true,
    () => false,
  );
const candidatos = [".output/public", "dist/client"];
const diretorio = process.argv[2]
  ? resolve(process.argv[2])
  : (
      await Promise.all(
        candidatos.map(async (p) =>
          (await existe(join(raiz, p, "index.html"))) ? join(raiz, p) : null,
        ),
      )
    ).find(Boolean);
if (!diretorio) throw new Error("Saída estática não encontrada.");

const esperados = new Set(
  paginas.map((p) => (p === "/" ? "index.html" : `${p.slice(1)}/index.html`)),
);
if (esperados.size !== paginas.length || paginas.some((p) => !/^\/(?:[a-z0-9-]+)?$/.test(p))) {
  throw new Error("Lista de páginas inválida ou duplicada.");
}
for (const pagina of paginas) {
  const arquivo = pagina === "/" ? "index.html" : `${pagina.slice(1)}/index.html`;
  const html = await readFile(join(diretorio, arquivo), "utf8");
  const corpo = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const h1 = corpo
    .match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]
    .replace(/<[^>]*>/g, "")
    .trim();
  if (pagina === "/") {
    const titulo = "DZ23 Jurídico.IA — Várias IAs argumentam. O advogado decide.";
    const ogTitle = corpo.match(/<meta\b[^>]*property=["']og:title["'][^>]*>/i)?.[0];
    if (!corpo.includes(`<title>${titulo}</title>`) || !ogTitle?.includes(`content="${titulo}"`)) {
      throw new Error("Título ou Open Graph da página inicial inconsistente.");
    }
  }
  if (
    !h1 ||
    !(Array.isArray(titulos[pagina]) ? titulos[pagina].includes(h1) : h1 === titulos[pagina]) ||
    !/<main\b/i.test(corpo) ||
    /name=["']robots["'][^>]*noindex/i.test(corpo)
  ) {
    throw new Error(`Conteúdo público ausente ou não indexável em ${arquivo}`);
  }
  console.log(`PASS ${arquivo} — ${h1.slice(0, 80)}`);
}
async function verificarArquivos(pasta) {
  for (const item of await readdir(pasta, { withFileTypes: true })) {
    const caminho = join(pasta, item.name);
    if (item.isDirectory()) await verificarArquivos(caminho);
    else if (item.isFile() && item.name.endsWith(".html")) {
      const nome = relative(diretorio, caminho).replaceAll("\\", "/");
      // A página offline é um arquivo estático mantido em public/.
      if (!esperados.has(nome) && nome !== "offline.html") {
        throw new Error(`HTML fora da lista pública: ${nome}`);
      }
    }
  }
}
await verificarArquivos(diretorio);
console.log("PASS ausência de HTML adicional na saída estática");
