import test from "node:test";
import assert from "node:assert/strict";
import { avaliarLicencas } from "./avaliar-licencas.mjs";
import { parseLicenca } from "./licencas.mjs";

const inventario = (licenca) => ({ formato: "dz23-inventario-lockfiles", versao: 1,
  fontes: [{ id: "teste", componentes: [{ nome: "exemplo", versao: "1", licenca }] }] });

test("aceita licença permitida explicitamente declarada", () => {
  assert.equal(avaliarLicencas(inventario({ estado: "DECLARADA", valor: "MIT" })).aprovado, true);
});

test("bloqueia licença ausente, desconhecida ou proibida", () => {
  for (const licenca of [null, { estado: "DESCONHECIDA" },
    { estado: "DECLARADA", valor: "GPL-3.0-only" }]) {
    assert.equal(avaliarLicencas(inventario(licenca)).aprovado, false);
  }
});

test("interpreta expressões SPDX válidas com precedência e parênteses", () => {
  assert.ok(parseLicenca("MIT OR Apache-2.0"));
  assert.ok(parseLicenca("Apache-2.0 AND (MIT OR BSD-3-Clause)"));
  assert.equal(parseLicenca("Apache-2.0 AND (MIT OR"), null);
  assert.equal(parseLicenca("MIT WITH Classpath-exception-2.0"), null);
  assert.equal(parseLicenca("LicenseRef-interno"), null);
});

test("política estrita não ignora licença bloqueada em expressão composta", () => {
  assert.equal(avaliarLicencas(inventario({ estado: "DECLARADA", valor: "Apache-2.0 AND LGPL-3.0-or-later" })).aprovado, false);
  assert.equal(avaliarLicencas(inventario({ estado: "DECLARADA", valor: "MIT OR Apache-2.0" })).aprovado, true);
  assert.equal(avaliarLicencas(inventario({ estado: "DECLARADA", valor: "MIT OR LGPL-3.0-only" })).aprovado, false);
});
