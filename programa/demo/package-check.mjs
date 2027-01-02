import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const demoDir = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(demoDir, "../desktop");
const required = [
  "case-list-fidelity.js", "case-support-fidelity.js", "settings-fidelity.js", "settings-fidelity.css", "document-fidelity.js", "document-fidelity.css", "main.js", "preload.js", "index.html", "renderer.js", "demo-pages.js", "case-views.js", "tribunal-data.js", "tribunal-views.js", "office-views.js", "edition-views.js", "styles.css", "package.json",
  "logo-claro.png", "logo-escuro.png", "escudo.png", "inter-latin.woff2",
  "eb-garamond-latin.woff2", "Inter-OFL.txt", "EBGaramond-OFL.txt",
];
const allowed = new Set(required);
const read = (dir, name) => fs.readFileSync(path.join(dir, name), "utf8");
const json = (dir, name) => JSON.parse(read(dir, name));

// Intentionally accepts only exact, reviewed filenames for the demo.
export function checkConfigs(demo, desktopConfigs, demoPackage) {
  const errors = [];
  const fail = message => errors.push(message);
  if (!Array.isArray(demo.files) || !demo.files.length) fail("Lista files ausente ou vazia.");
  const files = Array.isArray(demo.files) ? demo.files : [];
  if (new Set(files).size !== files.length) fail("Lista files contém duplicatas.");
  for (const file of files) {
    if (typeof file !== "string" || !allowed.has(file)) fail(`Arquivo fora da lista permitida: ${String(file)}`);
  }
  for (const file of required) if (!files.includes(file)) fail(`Arquivo obrigatório ausente: ${file}`);
  for (const key of Object.keys(demo)) {
    if (!["appId", "productName", "artifactName", "directories", "electronVersion", "files", "win", "nsis"].includes(key))
      fail(`Configuração adicional não permitida na demonstração: ${key}`);
  }
  for (const [section, keys] of [["directories", ["output"]], ["win", ["target", "icon"]], ["nsis", ["oneClick", "perMachine", "allowToChangeInstallationDirectory"]]]) {
    if (!demo[section] || Object.keys(demo[section]).some(key => !keys.includes(key))) fail(`Seção inválida: ${section}`);
  }
  for (const key of ["extraResources", "extraFiles", "asarUnpack", "extends", "beforePack", "afterPack", "afterSign", "publish"]) {
    if (key in demo) fail(`Configuração adicional não permitida na demonstração: ${key}`);
  }
  if (!demo.appId || !/\.demonstracao$/i.test(demo.appId)) fail("appId da demonstração inválido.");
  if (typeof demo.artifactName !== "string" || !/DEMONSTRACAO/i.test(demo.artifactName)) fail("Nome do artefato não identifica demonstração.");
  if (!demoPackage.private || demoPackage.main !== "main.js") fail("Pacote da demonstração inválido.");
  for (const [name, config] of Object.entries(desktopConfigs)) {
    if (!config.appId || config.appId === demo.appId) fail(`${name}: appId ausente ou compartilhado.`);
    if (config.artifactName === demo.artifactName && config.artifactName) fail(`${name}: artefato compartilhado.`);
    if (!Array.isArray(config.files) || !config.files.includes("src/**/*") ||
        !config.files.includes("!src/**/*.test.*") || !config.files.includes("package.json") ||
        config.files.some(f => !["src/**/*", "!src/**/*.test.*", "package.json"].includes(f))) {
      fail(`${name}: lista de arquivos do desktop fora da fronteira esperada.`);
    }
    if (/demo|demonstra[cç][aã]o|preview/i.test(JSON.stringify(config))) fail(`${name}: referência à demonstração.`);
    for (const resource of [...(config.extraResources ?? []), ...(config.extraFiles ?? [])]) {
      if (typeof resource !== "object" || resource === null || resource.from !== "local-stack" || resource.to !== "local-stack" ||
          Object.keys(resource).some(key => !["from", "to", "filter"].includes(key)) ||
          (resource.filter !== undefined && JSON.stringify(resource.filter) !== JSON.stringify(["**/*"])))
        fail(`${name}: recurso externo à fronteira local-stack.`);
    }
  }
  return errors;
}

export function checkCsp(html) {
  const errors = [];
  const metas = [...html.matchAll(/<meta\b[^>]*http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*>/gi)];
  if (metas.length !== 1) return ["É necessária exatamente uma CSP no HTML."];
  const content = metas[0][0].match(/\bcontent\s*=\s*(["'])(.*?)\1/i)?.[2];
  if (!content) return ["Conteúdo da CSP ausente."];
  const directives = new Map();
  for (const part of content.split(";").map(s => s.trim()).filter(Boolean)) {
    const [key, ...values] = part.split(/\s+/);
    if (directives.has(key)) errors.push(`Diretiva duplicada: ${key}`);
    directives.set(key, values.join(" "));
  }
  const expected = {
    "default-src": "'self'", "script-src": "'self'", "style-src": "'self'",
    "img-src": "'self' data:", "font-src": "'self'", "connect-src": "'none'",
    "object-src": "'none'", "base-uri": "'none'", "form-action": "'none'",
  };
  for (const [key, value] of Object.entries(expected))
    if (directives.get(key) !== value) errors.push(`CSP inválida: ${key}`);
  for (const key of directives.keys()) if (!(key in expected)) errors.push(`Diretiva CSP não revisada: ${key}`);
  return errors;
}

function verify() {
  const demo = json(demoDir, "electron-builder.demo.json");
  const configs = Object.fromEntries(["electron-builder.json", "electron-builder.local.json", "electron-builder.release.json"]
    .map(name => [name, json(desktopDir, name)]));
  const errors = [...checkConfigs(demo, configs, json(demoDir, "package.json")), ...checkCsp(read(demoDir, "index.html"))];
  for (const file of Array.isArray(demo.files) ? demo.files : []) {
    if (!allowed.has(file)) continue;
    if (!fs.existsSync(path.join(demoDir, file)) || !fs.statSync(path.join(demoDir, file)).isFile())
      errors.push(`Arquivo do pacote inexistente: ${file}`);
  }
  // Inspect only local manifests and source files. No network requests or servers.
  for (const file of ["index.html", "renderer.js", "preload.js", "main.js", "styles.css", "case-views.js", "tribunal-data.js", "tribunal-views.js", "office-views.js", "edition-views.js"]) {
    const source = read(demoDir, file);
    if (/\b(?:fetch\s*\(|XMLHttpRequest\b|WebSocket\s*\(|navigator\.sendBeacon\s*\(|localStorage\b|sessionStorage\b)/.test(source))
      errors.push(`API de rede ou armazenamento encontrada em ${file}`);
  }
  const html = read(demoDir, "index.html");
  for (const match of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const ref = match[1];
    if (!demo.files?.includes(ref)) errors.push(`Referência HTML fora do pacote: ${ref}`);
  }
  const css = read(demoDir, "styles.css");
  for (const match of css.matchAll(/url\(\s*["']?([^"'()\s]+)["']?\s*\)/gi)) {
    const ref = match[1];
    if (!ref.startsWith("data:") && !demo.files?.includes(ref)) errors.push(`Referência CSS fora do pacote: ${ref}`);
  }
  return errors;
}

function selfTest() {
  const demo = json(demoDir, "electron-builder.demo.json");
  const desktop = json(desktopDir, "electron-builder.json");
  const pkg = json(demoDir, "package.json");
  const check = config => checkConfigs(config, { desktop }, pkg);
  const valid = { ...demo, files: [...required] };
  assert.deepEqual(check(valid), []);
  for (const files of [["**/*"], [...required, "../desktop/src/main.js"], [...required, ".env"], required.slice(1), [...required, "main.js"], [null]]) {
    assert.ok(check({ ...valid, files }).length, `Lista inválida aceita: ${JSON.stringify(files)}`);
  }
  for (const change of [{ appId: desktop.appId }, { artifactName: "release.exe" }, { extraResources: ["../desktop"] }, { win: { extraResources: ["../desktop"] } }])
    assert.ok(check({ ...valid, ...change }).length);
  assert.ok(checkConfigs(valid, { desktop: { ...desktop, files: ["**/*"] } }, pkg).length);
  assert.ok(checkConfigs(valid, { desktop: { ...desktop, extraResources: [{ from: "../demo", to: "demo" }] } }, pkg).length);
  const html = read(demoDir, "index.html");
  assert.ok(checkCsp(html.replace("connect-src 'none'", "connect-src *")).length);
  assert.ok(checkCsp(html.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")).length);
  assert.ok(checkCsp("<html></html>").length);
  console.log("Testes negativos de configuração e CSP aprovados.");
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.includes("--self-test")) selfTest();
    else {
      const errors = verify();
      if (errors.length) {
        for (const error of errors) console.error(error);
        process.exitCode = 1;
      } else console.log("Fronteiras dos manifestos verificadas.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
