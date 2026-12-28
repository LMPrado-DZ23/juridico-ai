import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mustAnteriores, preservarProduto, preservarInterface, conferirInterfaceAnterior, resumoMudanca, SEPARADOR_PLANO } from "./must-anteriores.mjs";
import { gerar } from "./gerar-matriz-produto.mjs";
import { comparar } from "./proteger-denominador.mjs";

test("produto preserva os MUST anteriores e todas as linhas do plano vigente", () => {
  const anteriores = mustAnteriores("produto");
  const plano = gerar(readFileSync("docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md", "utf8"));
  const resultado = preservarProduto(plano);
  assert.equal(anteriores.length, 68);
  assert.equal(comparar(anteriores, resultado, { contratosPlano: resultado }).alteracoes.length, 0);
  for (const p of plano) {
    const r = resultado.find(x => x.id === p.id && x.portao === p.portao);
    assert.ok(r, p.id);
    assert.equal(r.prioridade, p.prioridade);
    assert.ok(r.criterio_aceite.includes(p.criterio_aceite), p.id);
  }
});

test("interface preserva todos os MUST e seus portões anteriores", () => {
  const anteriores = mustAnteriores("interface");
  const resultado = preservarInterface([]);
  assert.equal(anteriores.length, 134);
  assert.equal(comparar(anteriores, resultado).alteracoes.length, 0);
  assert.ok(resultado.every(r => r.estado === "NAO_VERIFICADO" && !r.sha && !r.evidencia));
});

test("critério novo não substitui o critério anterior", () => {
  const anterior = { id: "RQ-1", prioridade: "MUST", portao: "G-WEB-1", requisito: "Anterior", criterio_aceite: "Critério anterior" };
  const plano = [{ ...anterior, requisito: "Novo", criterio_aceite: "Critério novo" }];
  const [r] = preservarProduto(plano, [anterior]);
  assert.equal(r.criterio_aceite, "Critério anterior" + SEPARADOR_PLANO + "Novo\nCritério novo");
  assert.equal(comparar([anterior], [{ ...r, criterio_aceite: "Critério novo" }]).alteracoes.length, 1);
});

test("matriz de interface rejeita remoção e mudança de portão anteriores", () => {
  const linhas = preservarInterface([]);
  assert.deepEqual(conferirInterfaceAnterior(linhas), []);
  const id = linhas[0].id;
  assert.ok(conferirInterfaceAnterior(linhas.slice(1)).includes(id));
  const alteradas = linhas.map(r => r.id === id ? { ...r, portao: "POS_PILOTO" } : r);
  assert.ok(conferirInterfaceAnterior(alteradas).includes(id));
  const motorAlterado = linhas.map(r => r.id === id ? { ...r, motor: "outro" } : r);
  assert.ok(conferirInterfaceAnterior(motorAlterado).includes(id));
});

test("mudança histórica exige aprovação vinculada ao contrato exato", () => {
  const antes = preservarInterface([]);
  const depois = antes.map((r, i) => i ? r : { ...r, portao: "G-WEB-2" });
  const id = antes[0].id;
  const resumo = resumoMudanca(antes, depois, id);
  assert.ok(conferirInterfaceAnterior(depois).includes(id));
  assert.ok(conferirInterfaceAnterior(depois, undefined, new Set([id + ":divergente"])).includes(id));
  assert.ok(!conferirInterfaceAnterior(depois, undefined, new Set([id + ":" + resumo])).includes(id));
  const alterada = depois.map((r, i) => i ? r : { ...r, ambiente: "outro" });
  assert.ok(conferirInterfaceAnterior(alterada, undefined, new Set([id + ":" + resumo])).includes(id));
});

test("produto usa somente aprovação exata para substituir obrigação histórica", () => {
  const antes = [{ id: "RQ-1", prioridade: "MUST", portao: "G-WEB-1", requisito: "Anterior", criterio_aceite: "Critério" }];
  const plano = [{ ...antes[0], portao: "G-WEB-2", requisito: "Novo", criterio_aceite: "Novo critério" }];
  const resumo = resumoMudanca(antes, plano, "RQ-1");
  const sem = preservarProduto(plano, antes);
  assert.ok(sem.some(r => r.portao === "G-WEB-1"));
  assert.deepEqual(preservarProduto(plano, antes, new Set(["RQ-1:" + "0".repeat(64)])), sem);
  const com = preservarProduto(plano, antes, new Set(["RQ-1:" + resumo]));
  assert.deepEqual(com, plano);
  assert.equal(comparar(antes, com, { aprovacoesVerificadas: new Set(["RQ-1:" + resumo]) }).alteracoes[0].aprovado, true);
});
