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

const parseCsp = (policy) => {
  const directives = new Map();
  for (const segment of policy.split(";")) {
    const tokens = segment.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const [name, ...sources] = tokens;
    const normalizedName = name.toLowerCase();
    assert.match(name, /^[a-z-]+$/i, `Diretiva CSP inválida: ${name}`);
    assert.equal(directives.has(normalizedName), false, `Diretiva CSP duplicada: ${name}`);
    directives.set(normalizedName, sources);
  }
  return directives;
};

const configPath = path.join(tauriRoot, "tauri.conf.json");
const cargoPath = path.join(tauriRoot, "Cargo.toml");
const capabilitiesDirectory = path.join(tauriRoot, "capabilities");
const config = readJson(configPath);
const cargo = readText(cargoPath);

assert.equal(config.build?.devUrl, "http://localhost:5173", "devUrl inesperada");
assert.equal(config.build?.frontendDist, "../dist", "frontendDist inesperado");
assert.equal(config.bundle?.active, false, "bundle nativo não deve ser ativado sem homologação");

const configuredWindows = config.app?.windows;
assert.ok(Array.isArray(configuredWindows) && configuredWindows.length > 0, "Nenhuma janela Tauri configurada");
const configuredWindowLabels = configuredWindows.map((window) => window?.label).filter(Boolean);
assert.deepEqual(configuredWindowLabels, ["main"], "Apenas a janela principal deve ser permitida nesta fatia");

const csp = String(config.app?.security?.csp ?? "");
const cspDirectives = parseCsp(csp);
const expectedCspSources = new Map([
  ["default-src", ["'self'"]],
  ["base-uri", ["'self'"]],
  ["object-src", ["'none'"]],
  ["frame-ancestors", ["'none'"]],
  ["script-src", ["'self'"]],
  ["style-src", ["'self'", "'unsafe-inline'"]],
  ["img-src", ["'self'", "data:", "blob:"]],
  ["font-src", ["'self'", "data:"]],
  ["connect-src", ["'self'"]],
  ["form-action", ["'self'"]],
]);
for (const [directive, sources] of expectedCspSources) {
  assert.deepEqual(cspDirectives.get(directive), sources, `Política CSP inesperada em ${directive}`);
}
assert.deepEqual(
  [...cspDirectives.keys()].sort(),
  [...expectedCspSources.keys()].sort(),
  "CSP contém diretiva não aprovada",
);
for (const [directive, sources] of cspDirectives) {
  assert.equal(sources.includes("*"), false, `CSP contém origem curinga em ${directive}`);
  assert.equal(sources.includes("'unsafe-eval'"), false, `CSP permite unsafe-eval em ${directive}`);
  assert.equal(sources.includes("'wasm-unsafe-eval'"), false, `CSP permite WASM eval em ${directive}`);
  if (directive !== "style-src") {
    assert.equal(sources.includes("'unsafe-inline'"), false, `CSP permite inline em ${directive}`);
  }
}
assert.deepEqual(
  cspDirectives.get("connect-src"),
  ["'self'"],
  "A aplicação desktop não pode abrir conexões arbitrárias; adicione hosts reais somente com revisão",
);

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
  assert.equal(capability.identifier, "default", `Capability inesperada: ${path.basename(capabilityPath)}`);
  assert.equal(capability.local, true, `Capability deve ser local: ${path.basename(capabilityPath)}`);
  assert.equal(capability.remote, null, `Capability não pode autorizar conteúdo remoto: ${path.basename(capabilityPath)}`);
  assert.deepEqual(
    capability.windows ?? [],
    ["main"],
    `Capability deve estar limitada à janela main: ${path.basename(capabilityPath)}`,
  );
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

// O Tauri resolve frontendDist relativo ao diretório que contém tauri.conf.json.
const configuredDist = path.resolve(tauriRoot, config.build.frontendDist);
assertPathInside(configuredDist, desktopRoot, "frontendDist");
assert.equal(configuredDist, distRoot, "frontendDist deve apontar para o dist do desktop");
assert.ok(existsSync(configuredDist), `Artefato desktop ausente: ${configuredDist}. Execute o build antes do smoke test.`);
const indexPath = path.join(distRoot, "index.html");
assertFile(indexPath, "index.html do desktop");

const indexHtml = readText(indexPath);
assert.match(indexHtml, /<html[^>]+lang=["']pt-BR["']/i, "index.html sem idioma pt-BR");
assert.doesNotMatch(indexHtml, /http:\/\/localhost:5173|file:\/\//i, "index.html contém origem de desenvolvimento");
assert.doesNotMatch(indexHtml, /<base\b[^>]*href=["'](?:[a-z]+:|\/\/)/i, "index.html contém base remota");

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
  assert.doesNotMatch(content, /@tauri-apps\/api\b|@tauri-apps\/plugin-[a-z-]+\b|__TAURI(?:_INTERNALS)?__/, `IPC Tauri não autorizado no bundle: ${filePath}`);
  assert.doesNotMatch(content, /\bwindow\.open\s*\(/, `Abertura de janela externa não permitida no bundle: ${filePath}`);
}

console.log(`PASS: smoke desktop seguro (${distFiles.length} arquivos em dist, ${capabilityFiles.length} capability(s) sem permissões).`);
