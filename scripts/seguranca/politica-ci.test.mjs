import test from "node:test";
import assert from "node:assert/strict";
import { avaliarPoliticaCi } from "./politica-ci.mjs";

const sha = "a".repeat(40);
const nomes = ["sast", "sca", "segredos", "licencas", "sbom"];
const fixture = () => ({
  sha,
  resultados: Object.fromEntries(nomes.map((nome) => [nome, { status: "pass", sha, evidenciaSha256: "b".repeat(64) }])),
});

test("aprova resultados completos do SHA exato", () => {
  assert.deepEqual(avaliarPoliticaCi(sha, fixture()), { aprovado: true, erros: [] });
});

test("rejeita SHA inválido ou divergente", () => {
  for (const esperado of [undefined, "", "a".repeat(39), "b".repeat(40), "A".repeat(40)]) {
    assert.equal(avaliarPoliticaCi(esperado, fixture()).aprovado, false);
  }
  const relatorio = fixture();
  relatorio.sha = "a".repeat(39);
  assert.equal(avaliarPoliticaCi(sha, relatorio).aprovado, false);
});

for (const nome of nomes) {
  test(`rejeita ausência ou status inválido em ${nome}`, () => {
    const ausente = fixture();
    delete ausente.resultados[nome];
    assert.equal(avaliarPoliticaCi(sha, ausente).aprovado, false);
    for (const resultado of [null, {}, { status: "fail" }, { status: "skipped" }, { status: "pending" }, { status: true }]) {
      const relatorio = fixture();
      relatorio.resultados[nome] = resultado;
      assert.equal(avaliarPoliticaCi(sha, relatorio).aprovado, false);
    }
  });
}

test("rejeita estruturas inválidas e resultados herdados", () => {
  for (const relatorio of [null, [], {}, { sha, resultados: [] }]) {
    assert.equal(avaliarPoliticaCi(sha, relatorio).aprovado, false);
  }
  const relatorio = fixture();
  relatorio.resultados = Object.create(relatorio.resultados);
  assert.equal(avaliarPoliticaCi(sha, relatorio).aprovado, false);
});

test("cada resultado precisa corresponder ao SHA e identificar a evidência", () => {
  for (const nome of nomes) for (const alteracao of [
    { sha:"c".repeat(40) }, { sha:null }, { evidenciaSha256:"" },
    { evidenciaSha256:"z".repeat(64) }, { evidenciaSha256:"a".repeat(63) },
    { evidenciaSha256:undefined }
  ]) {
    const relatorio = fixture();
    Object.assign(relatorio.resultados[nome], alteracao);
    assert.equal(avaliarPoliticaCi(sha, relatorio).aprovado, false, nome);
  }
});

test("tipos e comprimentos inválidos são recusados", () => {
  for (const valor of [null, 123, {}, [], "a".repeat(41)]) {
    assert.equal(avaliarPoliticaCi(valor, fixture()).aprovado, false);
    assert.equal(avaliarPoliticaCi(sha, { ...fixture(), sha:valor }).aprovado, false);
  }
  for (const valor of [null, 123, [], "pass"])
    assert.equal(avaliarPoliticaCi(sha, { sha, resultados:valor }).aprovado, false);
});
