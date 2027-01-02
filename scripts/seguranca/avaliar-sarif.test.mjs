import test from "node:test";
import assert from "node:assert/strict";
import { avaliarSarif } from "./avaliar-sarif.mjs";
const documento = (results, rules = []) => ({ version: "2.1.0", runs: [
  { tool: { driver: { name: "CodeQL", rules } }, results }
] });
test("aceita análise completa sem achados", () => {
  assert.equal(avaliarSarif(documento([])).aprovado, true);
});
test("bloqueia alta severidade e achados sem nota", () => {
  assert.equal(avaliarSarif(documento([{ruleId:"a"}], [{id:"a", properties:{"security-severity":"7.0"}}])).aprovado, false);
  assert.equal(avaliarSarif(documento([{ruleId:"a", level:"error"}])).aprovado, false);
  assert.equal(avaliarSarif(documento([{ruleId:"a"}], [{id:"a", properties:{"security-severity":"4.0"}}])).aprovado, true);
});
test("recusa análise ausente ou incompleta", () => {
  for (const d of [{}, {version:"2.1.0", runs:[]}, documento(null)]) assert.throws(() => avaliarSarif(d));
  const d = documento([]);
  d.runs[0].invocations = [{ executionSuccessful: false }];
  assert.throws(() => avaliarSarif(d));
});
