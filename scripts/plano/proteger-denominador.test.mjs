import test from "node:test";
import assert from "node:assert/strict";
import { comparar, lerCsv, aprovacoesDoDono } from "./proteger-denominador.mjs";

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
  const a = { ...original, criterio_aceite: "A", resultado_esperado: "B", teste: "C", motor: "M", persona: "P", ambiente: "CI" };
  for (const campo of ["criterio_aceite", "resultado_esperado", "teste", "motor", "persona", "ambiente"]) {
    assert.equal(comparar([a], [{ ...a, [campo]: "alterado" }]).alteracoes.length, 1);
  }
});

test("aprovacao exige review autenticada do dono no HEAD exato", async () => {
  const head = "a".repeat(40), hash = "b".repeat(64);
  const linha = "DENOMINADOR_APROVADO RQ-1 " + hash + " PR 4";
  const info = { head:{sha:head, ref:"fatia/teste", repo:{full_name:"LMPrado-DZ23/juridico-ai"}},
    base:{ref:"fase/web", repo:{full_name:"LMPrado-DZ23/juridico-ai"}} };
  const review = { id:1, state:"APPROVED", commit_id:head, user:{login:"LMPrado-DZ23"}, body:linha };
  const consulta = (i, r) => async caminho => caminho.includes("/reviews?") ? [r] : i;
  assert.equal((await aprovacoesDoDono(linha, head, consulta(info, review))).size, 1);
  assert.equal((await aprovacoesDoDono(linha, head, consulta(info, {...review, user:{login:"outro"}}))).size, 0);
  assert.equal((await aprovacoesDoDono(linha, head, consulta(info, {...review, commit_id:"c".repeat(40)}))).size, 0);
  assert.equal((await aprovacoesDoDono(linha, head, undefined)).size, 0);
});

test("complemento arbitrário e origem alterada exigem aprovação", () => {
  const a = { ...original, criterio_aceite:"Critério", origem_plano:"Origem" };
  for (const b of [{ ...a, criterio_aceite:"Critério\n\nPlano vigente — conteúdo arbitrário" }, { ...a, origem_plano:"Outra" }])
    assert.equal(comparar([a], [b]).alteracoes.length, 1);
});

test("relatório inclui alteração exclusiva de origem", () => {
  const a = { ...original, origem_plano:"A" };
  const r = comparar([a], [{ ...a, origem_plano:"B" }]);
  assert.deepEqual(r.inclusoes, [a.id]);
  assert.equal(r.alteracoes[0].aprovado, false);
});
