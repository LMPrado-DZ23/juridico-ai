import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const testsDirectory = path.dirname(fileURLToPath(import.meta.url));
const desktopRoot = path.resolve(testsDirectory, "..");
const tauriRoot = path.join(desktopRoot, "src-tauri");
const distRoot = path.join(desktopRoot, "dist");

const readText = (filePath) => readFileSync(filePath, "utf8");
const readJson = (filePath) => JSON.parse(readText(filePath));

const assertFile = (filePath, description) => {
  assert.ok(existsSync(filePath), `${description} ausente: ${filePath}`);
  assert.equal(statSync(filePath).isFile(), true, `${description} não é arquivo: ${filePath}`);
};

const assertPathInside = (candidatePath, rootPath, description) => {
  const relative = path.relative(rootPath, candidatePath);
  assert.ok(
    relative && !relative.startsWith("..") && !path.isAbsolute(relative),
    `${description} aponta para fora do dist: ${candidatePath}`,
  );
};

const configPath = path.join(tauriRoot, "tauri.conf.json");
const cargoPath = path.join(tauriRoot, "Cargo.toml");
const capabilitiesDirectory = path.join(tauriRoot, "capabilities");
const config = readJson(configPath);
const cargo = readText(cargoPath);

assert.equal(config.build?.devUrl, "http://localhost:5173", "devUrl inesperada");
assert.equal(config.build?.frontendDist, "../dist", "frontendDist inesperado");
assert.equal(config.bundle?.active, false, "bundle nativo não deve ser ativado sem homologação");

const csp = String(config.app?.security?.csp ?? "");
for (const directive of [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "script-src 'self'",
  "form-action 'self'",
]) {
  assert.ok(csp.includes(directive), `Diretiva CSP ausente: ${directive}`);
}
assert.doesNotMatch(csp, /unsafe-eval|unsafe-inline\s*(?:;|$)/, "CSP permite código executável inseguro");
assert.doesNotMatch(csp, /(?:^|\s)\*(?:\s|;|$)/, "CSP contém origem curinga");
assert.doesNotMatch(csp, /connect-src\s+[^;]*\bhttps:/, "CSP permite qualquer origem HTTPS");

const forbiddenNativeCapabilities = [
  "tauri-plugin-shell",
  "tauri-plugin-fs",
  "tauri-plugin-dialog",
  "tauri-plugin-process",
  "tauri-plugin-http",
];
for (const plugin of forbiddenNativeCapabilities) {
  assert.doesNotMatch(cargo, new RegExp(plugin.replaceAll("-", "\\-")), `Plugin nativo proibido: ${plugin}`);
}

assert.ok(existsSync(capabilitiesDirectory), `Diretório de capabilities ausente: ${capabilitiesDirectory}`);
const capabilityFiles = readdirSync(capabilitiesDirectory)
  .filter((fileName) => fileName.endsWith(".json"))
  .map((fileName) => path.join(capabilitiesDirectory, fileName));
assert.ok(capabilityFiles.length > 0, "Nenhum arquivo de capability foi encontrado");

for (const capabilityPath of capabilityFiles) {
  const capability = readJson(capabilityPath);
  assert.deepEqual(
    capability.permissions ?? [],
    [],
    `Capability concede permissões nativas: ${path.basename(capabilityPath)}`,
  );
}

assertFile(path.join(tauriRoot, "icons", "icon.ico"), "Ícone desktop");
const desktopIcon = readFileSync(path.join(tauriRoot, "icons", "icon.ico"));
assert.equal(desktopIcon.length > 0, true, "Ícone desktop vazio");
assert.equal(
  createHash("sha256").update(desktopIcon).digest("hex").toUpperCase(),
  "296C658D25A217CDC909D26EE6387D002CE3C33AD9FE244E48D9AF4B65F2156A",
  "Ícone desktop não corresponde ao asset oficial verificado",
);

assert.ok(existsSync(distRoot), `Artefato desktop ausente: ${distRoot}. Execute o build antes do smoke test.`);
const indexPath = path.join(distRoot, "index.html");
assertFile(indexPath, "index.html do desktop");

const indexHtml = readText(indexPath);
assert.match(indexHtml, /<html[^>]+lang=["']pt-BR["']/i, "index.html sem idioma pt-BR");
assert.doesNotMatch(indexHtml, /http:\/\/localhost:5173|file:\/\//i, "index.html contém origem de desenvolvimento");

const scriptSources = [...indexHtml.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(
  (match) => match[1],
);
assert.ok(scriptSources.length > 0, "index.html não referencia o bundle JavaScript");
assert.doesNotMatch(indexHtml, /<script\b(?![^>]*\bsrc=)[^>]*>/i, "index.html contém script inline");

for (const source of scriptSources) {
  assert.doesNotMatch(source, /^(?:[a-z]+:|\/\/)/i, `Script remoto não permitido: ${source}`);
  const assetPath = path.resolve(distRoot, source.replace(/^\//, ""));
  assertPathInside(assetPath, distRoot, `Script ${source}`);
  assertFile(assetPath, `Bundle referenciado por index.html (${source})`);
}

const localLinks = [...indexHtml.matchAll(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)].map(
  (match) => match[1],
);
for (const href of localLinks) {
  if (/^(?:data:|mailto:|https?:|\/\/)/i.test(href)) {
    assert.fail(`Recurso externo em index.html: ${href}`);
  }
  const assetPath = path.resolve(distRoot, href.replace(/^\//, ""));
  assertPathInside(assetPath, distRoot, `Recurso ${href}`);
  assertFile(assetPath, `Recurso referenciado por index.html (${href})`);
}

const distFiles = [];
const visit = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(entryPath);
    else distFiles.push(entryPath);
  }
};
visit(distRoot);
assert.ok(distFiles.length > 1, "dist não contém bundles além do index.html");

for (const filePath of distFiles) {
  const content = readText(filePath);
  assert.doesNotMatch(content, /@tauri-apps\/plugin-(?:shell|fs)\b|tauri-plugin-(?:shell|fs)\b/, `API nativa proibida no bundle: ${filePath}`);
}

console.log(`PASS: smoke desktop seguro (${distFiles.length} arquivos em dist, ${capabilityFiles.length} capability(s) sem permissões).`);
