import test from "node:test";
import assert from "node:assert/strict";
import { avaliarSarif } from "./avaliar-sarif.mjs";

const sarif = (results, rules = []) => ({
  version: "2.1.0",
  runs: [{ tool: { driver: { name: "CodeQL", rules } }, results }],
});

test("não bloqueia aviso CodeQL sem classificação de segurança", () => {
  assert.deepEqual(avaliarSarif(sarif([{ ruleId: "quality-warning", level: "warning" }])), {
    aprovado: true,
    bloqueios: 0,
  });
});

test("bloqueia somente severidade de segurança alta ou crítica", () => {
  assert.equal(avaliarSarif(sarif(
    [{ ruleId: "high" }],
    [{ id: "high", properties: { "security-severity": "7.0" } }],
  )).aprovado, false);
  assert.equal(avaliarSarif(sarif(
    [{ ruleId: "medium" }],
    [{ id: "medium", properties: { "security-severity": "6.9" } }],
  )).aprovado, true);
});

test("recusa SARIF ausente, não-CodeQL ou incompleto", () => {
  assert.throws(() => avaliarSarif({}));
  assert.throws(() => avaliarSarif({ version: "2.1.0", runs: [{ tool: { driver: { name: "Outro" } }, results: [] }] }));
  const incompleto = sarif([]);
  incompleto.runs[0].invocations = [{ executionSuccessful: false }];
  assert.throws(() => avaliarSarif(incompleto));
});
