import test from "node:test";
import assert from "node:assert/strict";
import { avaliarLicencas } from "./avaliar-licencas.mjs";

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
