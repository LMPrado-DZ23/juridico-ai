import test from "node:test";
import assert from "node:assert/strict";
import { comparar, lerCsv } from "./proteger-denominador.mjs";

const original = { id: "RQ-1", prioridade: "MUST", requisito: "Texto", portao: "G-WEB-1" };
test("CSV preserva virgulas e aspas", () => {
  assert.deepEqual(lerCsv('id,requisito\r\n1,"a, ""b"""\r\n'), [{ id: "1", requisito: 'a, "b"' }]);
  assert.throws(() => lerCsv('id\n"ab'));
});
test("bloqueia remocao, rebaixamento, criterio e adiamento", () => {
  for (const depois of [[], [{ ...original, prioridade: "SHOULD" }], [{ ...original, requisito: "Outro" }], [{ ...original, portao: "G-WEB-2" }]]) {
    assert.equal(comparar([original], depois).alteracoes.length, 1);
    assert.equal(comparar([original], depois).alteracoes[0].aprovado, false);
  }
});
test("texto de checkpoint nao autoriza mudanca", () => {
  const depois = [{ ...original, portao: "G-WEB-2" }];
  const a = comparar([original], depois).alteracoes[0];
  assert.equal(comparar([original], depois, { registro: "DENOMINADOR_APROVADO " + a.id + " " + a.resumo }).alteracoes[0].aprovado, false);
});

test("portao legado exige classificacao inicial exata", () => {
  const antigo = { ...original, portao: "https://example.com/run" };
  assert.equal(comparar([antigo], [original]).alteracoes.length, 1);
  assert.equal(comparar([antigo], [{ ...original, portao: "POS_PILOTO" }], { portaoInicial: () => "G-WEB-1" }).alteracoes.length, 1);
  assert.equal(comparar([antigo], [original], { portaoInicial: () => "G-WEB-1" }).alteracoes.length, 0);
});

test("protege criterios e testes existentes", () => {
  const a = { ...original, criterio_aceite: "A", resultado_esperado: "B", teste: "C", motor: "M", persona: "P" };
  for (const campo of ["criterio_aceite", "resultado_esperado", "teste", "motor", "persona"]) {
    assert.equal(comparar([a], [{ ...a, [campo]: "alterado" }]).alteracoes.length, 1);
  }
});
