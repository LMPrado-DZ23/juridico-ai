import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const csvPath = path.join(root, "docs/plano/telas/LISTA_DE_TELAS.csv");
const outputPath = path.join(import.meta.dirname, "route-catalog.js");

function parseRow(line) {
  const fields = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && line[i + 1] === '"' && quoted) { field += '"'; i += 1; continue; }
    if (char === '"') { quoted = !quoted; continue; }
    if (char === "," && !quoted) { fields.push(field); field = ""; continue; }
    field += char;
  }
  fields.push(field);
  return fields;
}

const [, ...lines] = fs.readFileSync(csvPath, "utf8").split(/\r?\n/).filter(Boolean);
const routes = lines.map(parseRow).map(([id, label, origem, etapa]) => ({ id, label, origem, etapa }));
if (routes.length !== 210 || new Set(routes.map(route => route.id)).size !== routes.length) {
  throw new Error(`catálogo inválido: ${routes.length} linhas`);
}
fs.writeFileSync(outputPath, `window.DZ23_ROUTE_CATALOG = ${JSON.stringify(routes, null, 2)};\n`, "utf8");
console.log(`Catálogo demo gerado: ${routes.length} telas`);
