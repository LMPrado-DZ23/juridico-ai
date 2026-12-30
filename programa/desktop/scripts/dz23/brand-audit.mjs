import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const desktopRoot = path.resolve(import.meta.dirname, "../..");
const distArg = process.argv.find((arg) => arg.startsWith("--dist="));
const distRoot = path.resolve(distArg ? distArg.slice("--dist=".length) : path.join(desktopRoot, "dist"));
const failures = [];

function read(relativePath) {
  const file = path.join(desktopRoot, relativePath);
  if (!fs.existsSync(file)) {
    failures.push(`arquivo ausente: ${relativePath}`);
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

function requireText(relativePath, value, expected) {
  if (!value.includes(expected)) failures.push(`${relativePath} não contém ${JSON.stringify(expected)}`);
}

function stripNonVisibleHtml(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ");
}

function assertNoBaseBrand(relativePath, source) {
  const visible = stripNonVisibleHtml(source);
  if (/\b(?:MikeOSS|Mike Desktop|Mike\.app|Open Legal Products)\b/i.test(visible)) {
    failures.push(`${relativePath} exibe a marca da base fora de Licenças e créditos`);
  }
}

const packageJson = JSON.parse(read("package.json"));
const builderJson = JSON.parse(read("electron-builder.json"));
requireText("package.json", packageJson.productName ?? "", "DZ23 Jurídico.IA");
requireText("electron-builder.json", builderJson.productName ?? "", "DZ23 Jurídico.IA");
// O identificador legado é preservado para que instalações Mike existentes
// recebam atualização; a marca exibida e o productName continuam sendo DZ23.
const allowedAppIds = new Set(["br.com.dz23.juridicoai", "com.openlegalproducts.mike"]);
if (!allowedAppIds.has(builderJson.appId ?? "")) {
  failures.push(`electron-builder.json possui appId não permitido: ${JSON.stringify(builderJson.appId ?? "")}`);
}

for (const relativePath of [
  "src/pages/connect.html",
  "src/pages/file-access.html",
  "src/pages/local-boot.html",
]) {
  const source = read(relativePath);
  assertNoBaseBrand(relativePath, source);
  if (source && !source.includes('lang="pt-BR"')) {
    failures.push(`${relativePath} não declara lang=pt-BR`);
  }
}

const main = read("src/main.js");
const menuStart = main.indexOf("function buildMenu");
const menuEnd = main.indexOf("Menu.setApplicationMenu", menuStart);
const menu = menuStart >= 0 && menuEnd > menuStart ? main.slice(menuStart, menuEnd) : "";
assertNoBaseBrand("src/main.js (menu)", menu);
requireText("src/main.js (menu)", menu, "DZ23 Jurídico.IA no GitHub");
requireText("src/main.js (menu)", menu, "Central de ajuda do DZ23 Jurídico.IA");

const icon = path.join(desktopRoot, "assets", "icon-1024.png");
if (!fs.existsSync(icon) || fs.statSync(icon).size < 1024) {
  failures.push("ícone oficial do DZ23 ausente ou vazio");
}

if (fs.existsSync(distRoot)) {
  const topLevel = fs.readdirSync(distRoot);
  if (!topLevel.some((name) => /DZ23/i.test(name))) {
    failures.push(`o diretório de distribuição não contém artefato com nome DZ23: ${topLevel.join(", ")}`);
  }
  if (topLevel.some((name) => /^(Mike|MikeOSS)/i.test(name))) {
    failures.push("artefato de distribuição usa o nome da base");
  }
}

const packagedResources = path.join(distRoot, "win-unpacked", "resources");
const requiredLocalStack = [
  "local-stack/bin/pg/bin/postgres.exe",
  "local-stack/bin/pg/bin/initdb.exe",
  "local-stack/bin/pg/bin/pg_ctl.exe",
  "local-stack/bin/pg/share/extension/pgcrypto.control",
  "local-stack/bin/pg/share/extension/pg_trgm.control",
  "local-stack/bin/postgrest.exe",
  "local-stack/bin/gotrue.exe",
  "local-stack/bin/gotrue-migrations",
  "local-stack/app/backend/dist/index.js",
  "local-stack/app/frontend/frontend/server.js",
];
if (fs.existsSync(packagedResources)) {
  for (const relativePath of requiredLocalStack) {
    if (!fs.existsSync(path.join(packagedResources, relativePath))) {
      failures.push(`stack local ausente no pacote: ${relativePath}`);
    }
  }
} else {
  failures.push("resources do instalador Windows não encontrados para auditar o stack local");
}

if (failures.length) {
  console.error("AUDITORIA_DZ23_MARCA: FAIL");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`AUDITORIA_DZ23_MARCA: PASS (${distRoot})`);
}
