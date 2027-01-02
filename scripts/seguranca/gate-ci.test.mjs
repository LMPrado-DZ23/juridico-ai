import test from "node:test";
import assert from "node:assert/strict";
import { scanDependencies, scanLicenses, scanSast, scanSecrets } from "./gate-ci.mjs";

const sha = "a".repeat(40);
const inventario = (componentes) => ({ formato: "dz23-inventario-lockfiles", versao: 1, fontes: [{ id: "npm-raiz", sha256: "b".repeat(64), componentes }] });
const componente = (nome, versao, licenca = "MIT") => ({ nome, versao, licenca: { estado: licenca ? "DECLARADA" : "DESCONHECIDA", valor: licenca } });

test("SAST reprova execução dinâmica plantada e aprova código seguro", () => {
  assert.equal(scanSast([{ file: "programa/src/a.js", text: "const x = 1;" }], sha).status, "pass");
  const result = scanSast([{ file: "programa/src/plantado.js", text: "eval(input);\nnew Function(input);" }], sha);
  assert.equal(result.status, "fail");
  assert.equal(result.findings.length, 2);
});

test("scanner de segredos reprova token sintético plantado e não ecoa valor", () => {
  const planted = ["AKIA", "1234567890ABCDEF"].join("");
  const result = scanSecrets([{ file: "programa/src/plantado.js", text: `const key = '${planted}';` }], sha);
  assert.equal(result.status, "fail");
  assert.equal(result.findings[0].rule, "AWS-ACCESS-KEY");
  assert.equal(JSON.stringify(result).includes(planted), false);
});

test("SCA reprova versão conhecida pela política local", () => {
  const result = scanDependencies(inventario([componente("lodash", "4.17.20")]), sha);
  assert.equal(result.status, "fail");
  assert.equal(result.findings[0].advisory, "LOCAL-NPM-LODASH-<4.17.21");
  assert.equal(scanDependencies(inventario([componente("lodash", "4.17.21")]), sha).status, "pass");
});

test("política de licenças reprova licença desconhecida e proibida", () => {
  assert.equal(scanLicenses(inventario([componente("safe", "1.0.0")]), sha).status, "pass");
  const unknown = scanLicenses(inventario([componente("unknown", "1.0.0", null)]), sha);
  assert.equal(unknown.status, "fail");
  assert.equal(unknown.findings.unknown.length, 1);
  const prohibited = scanLicenses(inventario([componente("copyleft", "1.0.0", "GPL-3.0-only")]), sha);
  assert.equal(prohibited.status, "fail");
  assert.equal(prohibited.findings.prohibited.length, 1);
});

test("gate não classifica expressão composta pelo primeiro termo", () => {
  const result = scanLicenses(inventario([
    componente("safe", "1.0.0", "Apache-2.0 AND LGPL-3.0-or-later"),
    componente("choice", "1.0.0", "MIT OR Apache-2.0"),
  ]), sha);
  assert.equal(result.status, "fail");
  assert.equal(result.findings.prohibited.length, 1);
});
