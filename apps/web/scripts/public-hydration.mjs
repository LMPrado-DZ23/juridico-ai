import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Somente HTML público pré-renderizado. A navegação por links continua disponível
// antes da hidratação. A aplicação carrega após a primeira oportunidade de pintura.
export function preparePublicHydration(html) {
  const entries = [...html.matchAll(/<script\b[^>]*\btype="module"[^>]*\bsrc="(\/assets\/[A-Za-z0-9_.-]+\.js)"[^>]*><\/script>/gi)];
  if (entries.length !== 1) throw new Error("Entrada de hidratação pública inesperada.");
  const [script, entry] = entries[0];
  const bootstrap = `<script defer src="/hydrate-public.js" data-entry="${entry}"></script>`;
  return html
    .replace(/<link\b(?=[^>]*\brel="modulepreload")[^>]*>/gi, "")
    .replace(script, bootstrap);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [directory, list] = process.argv.slice(2);
  if (!directory || !list) throw new Error("Informe a saída estática e a lista de páginas.");
  const pages = JSON.parse(await readFile(list, "utf8"));
  for (const page of pages) {
    if (!/^\/(?:[a-z0-9-]+)?$/.test(page)) throw new Error("Página pública inválida.");
    const file = join(directory, page === "/" ? "index.html" : `${page.slice(1)}/index.html`);
    await writeFile(file, preparePublicHydration(await readFile(file, "utf8")));
  }
}
