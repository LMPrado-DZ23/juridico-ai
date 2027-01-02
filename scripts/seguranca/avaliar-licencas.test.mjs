import test from "node:test";
import assert from "node:assert/strict";
import { avaliarLicencas } from "./avaliar-licencas.mjs";

const inventario = licenca => ({ formato: "dz23-inventario-lockfiles", versao: 1,
  fontes: [{ id: "teste", componentes: [{ nome: "exemplo", versao: "1", licenca }] }] });
test("permite licença declarada da lista", () => {
  assert.equal(avaliarLicencas(inventario({ estado: "DECLARADA", valor: "MIT" })).aprovado, true);
});
test("bloqueia ausentes, desconhecidas e copyleft", () => {
  for (const licenca of [null, { estado: "DESCONHECIDA" },
    ...["GPL-3.0-only", "MIT OR AGPL-3.0-only", "texto", ""].map(valor => ({ estado: "DECLARADA", valor }))]) {
    assert.equal(avaliarLicencas(inventario(licenca)).aprovado, false);
  }
});
test("recusa inventário vazio ou malformado", () => {
  for (const dados of [null, {}, { formato: "dz23-inventario-lockfiles", versao: 1, fontes: [] }])
    assert.throws(() => avaliarLicencas(dados));
});
test("revisão exige identidade, hash e evidência e recusa divergência", () => {
  const dados = inventario(null);
  dados.fontes[0].sha256 = "a".repeat(64);
  const revisao = { fonte:"teste", lockSha256:"a".repeat(64), nome:"exemplo", versao:"1",
    licenca:"MIT", evidencia:"docs/f0/revisao.md#exemplo" };
  assert.equal(avaliarLicencas(dados, [revisao]).aprovado, true);
  assert.equal(avaliarLicencas(dados, [{...revisao, lockSha256:"b".repeat(64)}]).aprovado, false);
  assert.throws(() => avaliarLicencas(dados, [revisao, revisao]));
  assert.throws(() => avaliarLicencas(dados, [{...revisao, evidencia:""}]));
  dados.fontes[0].componentes[0].licenca = { estado:"DECLARADA", valor:"ISC" };
  assert.throws(() => avaliarLicencas(dados, [revisao]));
});
