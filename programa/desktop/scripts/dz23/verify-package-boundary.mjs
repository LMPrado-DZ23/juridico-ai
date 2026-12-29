import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const desktopDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const repoDir = path.resolve(desktopDir, "../..");
const demoDir = path.join(repoDir, "programa", "demo");
const builder = JSON.parse(fs.readFileSync(path.join(desktopDir, "electron-builder.json"), "utf8"));

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

test("pacote real tem allowlist e não referencia demonstração", () => {
  assert.ok(Array.isArray(builder.files));
  assert.ok(builder.files.includes("src/**/*"));
  assert.ok(builder.files.includes("package.json"));
  assert.ok(builder.files.some(pattern => pattern.startsWith("!src/**/*.test.")));
  assert.equal(builder.files.some(pattern => /demo|DEMONSTRAÇÃO|preview/i.test(pattern)), false);
  assert.equal(builder.files.some(pattern => pattern.includes("programa/demo")), false);
  assert.equal(walk(path.join(desktopDir, "demo")).length, 0, "a demonstração não pode estar dentro de programa/desktop");
});

test("a demonstração não contém integrações de rede ou armazenamento externo", () => {
  const files = walk(demoDir).filter(file => /\.(js|html|css|json)$/.test(file) && !file.includes(`${path.sep}dist${path.sep}`) && !/(?:\.test|e2e)\.[^.]+$/.test(file) && !file.endsWith("package-lock.json"));
  assert.ok(files.length >= 5, "a demonstração isolada deve existir para o teste de fronteira");
  const source = files.map(file => fs.readFileSync(file, "utf8")).join("\n");
  for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket", "navigator.sendBeacon", "localStorage", "sessionStorage"]) {
    assert.equal(source.includes(forbidden), false, `API proibida encontrada: ${forbidden}`);
  }
  assert.equal(/https?:\/\/(?!\s|servidor\.seu-escritorio\.example|servidor-do-escritorio\.exemplo)/i.test(source), false, "a demonstração não pode conter endereço de rede");
});
