import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extrairProduto, expandFrontend, conferirEsperados, parseCsv, PORTOES } from "./gerar-matrizes-pc.mjs";

const plano = readFileSync(new URL("../../docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md", import.meta.url), "utf8");
const telas = readFileSync(new URL("../../docs/plano/telas/README.md", import.meta.url), "utf8");

test("extrai as três famílias do Plano Mestre sem duplicar requisito/portão", () => {
  const rows = extrairProduto(plano);
  assert.ok(rows.length > 200);
  assert.ok(rows.some(r => r.id === "RQ-136" && r.portao === "G-BASE"));
  assert.ok(rows.some(r => r.id === "NF-13" && r.portao === "G-APP-1"));
  assert.ok(rows.some(r => r.id === "NF-13" && r.portao === "G-EMP"));
  assert.equal(new Set(rows.map(r => `${r.id}@${r.portao}`)).size, rows.length);
  assert.ok(rows.every(r => r.estado === "NAO_VERIFICADO" && r.sha === "" && r.nivel_ci === ""));
});

test("a matriz de telas é derivada apenas dos desenhos do programa", () => {
  const rows = expandFrontend(telas);
  assert.ok(rows.length >= 40);
  assert.ok(rows.some(r => r.id === "TELA-AUTOS" && r.portao === "G-APP-1"));
  assert.ok(rows.some(r => r.id === "TELA-ATIVAR" && r.portao === "G-LOCAL-1"));
  assert.ok(rows.every(r => PORTOES.includes(r.portao)));
});

test("a conferência acusa linha ausente ou contrato alterado", () => {
  const expected = [{ id: "X", portao: "G-BASE", requisito: "r" }];
  assert.deepEqual(conferirEsperados(expected, expected), []);
  assert.deepEqual(conferirEsperados(expected, []), ["Ausente: X@G-BASE"]);
  assert.deepEqual(conferirEsperados(expected, [{ ...expected[0], requisito: "alterado" }]), ["Contrato alterado: X@G-BASE:requisito"]);
});

test("o parser CSV não aceita perder campos", () => {
  assert.deepEqual(parseCsv('id,portao\n"RQ-1","G-BASE"\n'), [{ id: "RQ-1", portao: "G-BASE" }]);
  assert.throws(() => parseCsv('id,portao\n"RQ-1,G-BASE\n'), /aspas abertas/);
});
