import test from "node:test";
import assert from "node:assert/strict";
import { calcularProgresso, COLUNAS } from "./progresso-matriz.mjs";

const linha = (valores) => COLUNAS.map((coluna) => valores[coluna] ?? "").join(",");
const cabecalho = COLUNAS.join(",");
const base = {
  id: "RQ-1", requisito: "Teste", motor: "M01", prioridade: "MUST",
  portao: "G-BASE", estado: "NAO_VERIFICADO", nivel_ci: "NOT_RUN",
  sha: "", evidencia: "plano:1", data: "", secao_origem: "28.1",
};

test("calcula somente PASS e CI_VERIFIED no denominador MUST", () => {
  const pass = { ...base, id: "RQ-1", estado: "PASS", sha: "a".repeat(40) };
  const ci = { ...base, id: "RQ-2", estado: "CI_VERIFIED", sha: "b".repeat(40) };
  const should = {
    ...base, id: "RQ-3", prioridade: "SHOULD", estado: "PASS", sha: "c".repeat(40),
  };
  const result = calcularProgresso([cabecalho, linha(pass), linha(ci), linha(should)].join("\n"));
  assert.deepEqual(result, {
    total_linhas: 3, must_total: 2, must_verificados: 2, percentual: 100,
    formula: "2/2 MUST",
    must_motor_nao_declarado: 0,
    ids_motor_nao_declarado: [],
  });
});

test("não conta PASS sem SHA entregue", () => {
  const pass = { ...base, estado: "PASS" };
  assert.throws(() => calcularProgresso([cabecalho, linha(pass)].join("\n")), /exige SHA/);
});

test("não conta CI_VERIFIED sem evidência entregue", () => {
  const ci = { ...base, estado: "CI_VERIFIED", sha: "a".repeat(40), evidencia: "" };
  assert.throws(() => calcularProgresso([cabecalho, linha(ci)].join("\n")), /exige evidência/);
});

test("mantém requisito não verificado no denominador", () => {
  const first = { ...base, id: "RQ-1", estado: "PASS", sha: "a".repeat(40) };
  const second = { ...base, id: "RQ-2", motor: "NAO_DECLARADO" };
  const result = calcularProgresso([cabecalho, linha(first), linha(second)].join("\n"));
  assert.equal(result.formula, "1/2 MUST");
  assert.equal(result.percentual, 50);
  assert.deepEqual(result.ids_motor_nao_declarado, ["RQ-2"]);
});

test("não descarta linha CSV corrompida formada por vírgulas", () => {
  assert.throws(
    () => calcularProgresso([cabecalho, ",,,,,,,,,,"].join("\n")),
    /MUST|quantidade de colunas inválida|ID inválido/,
  );
});

test("recusa aspas fora de campo CSV asado", () => {
  assert.throws(
    () => calcularProgresso([cabecalho, linha({ ...base, requisito: "teste\"invalido" })].join("\n")),
    /Aspas inválidas/,
  );
});

test("recusa campo CSV asado sem fechamento no EOF", () => {
  assert.throws(
    () => calcularProgresso(`${cabecalho}\nRQ-1,"aberto`),
    /Aspas não fechadas/,
  );
});

test("ignora linhas realmente vazias sem alterar a contagem", () => {
  const pass = { ...base, estado: "PASS", sha: "a".repeat(40) };
  const result = calcularProgresso([cabecalho, "", linha(pass), "", ""].join("\n"));
  assert.equal(result.formula, "1/1 MUST");
});
