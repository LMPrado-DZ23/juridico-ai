import test from "node:test";
import assert from "node:assert/strict";
import {
  ProcessDeadlineCivilDateSchema,
  ProcessConfirmedDeadlineFilterSchema,
  serializeProcessConfirmedDeadlineFilter,
} from "../src/process-deadline-filter.ts";

test("aceita datas civis reais, inclusive anos bissextos gregorianos", () => {
  for (const date of ["0001-01-01", "2000-02-29", "2024-02-29", "9999-12-31"]) {
    assert.equal(ProcessDeadlineCivilDateSchema.safeParse(date).success, true, date);
  }
});

test("rejeita datas impossíveis, formatos e horários", () => {
  for (const date of [
    "0000-01-01", "1900-02-29", "2025-02-29", "2024-04-31", "2024-00-01",
    "2024-13-01", "2024-01-00", "2024-1-01", "2024-01-01T00:00:00Z",
    " 2024-01-01", "", null, 20240101,
  ]) {
    assert.equal(ProcessDeadlineCivilDateSchema.safeParse(date).success, false, String(date));
  }
});

test("aceita limites independentes e intervalo inclusivo de um dia", () => {
  for (const filter of [
    { prazo_confirmado_de: "2024-02-29" },
    { prazo_confirmado_ate: "2024-03-01" },
    { prazo_confirmado_de: "2024-02-29", prazo_confirmado_ate: "2024-02-29" },
    { prazo_confirmado_de: "2024-02-29", prazo_confirmado_ate: "2024-03-01" },
  ]) {
    assert.equal(ProcessConfirmedDeadlineFilterSchema.safeParse(filter).success, true);
    assert.deepEqual(Object.fromEntries(serializeProcessConfirmedDeadlineFilter(filter)), filter);
  }
  assert.equal(serializeProcessConfirmedDeadlineFilter().toString(), "");
});

test("rejeita filtro ativo vazio, invertido, inválido ou com campos não contratados", () => {
  for (const filter of [
    {}, { prazo_confirmado_de: undefined }, { prazo_confirmado_de: "2025-02-29" },
    { prazo_confirmado_de: "2025-03-02", prazo_confirmado_ate: "2025-03-01" },
    { prazo_confirmado_de: "2025-03-01", prazo_sugerido: true },
    { prazo_confirmado_ate: null }, null,
  ]) {
    assert.equal(ProcessConfirmedDeadlineFilterSchema.safeParse(filter).success, false);
    assert.throws(() => serializeProcessConfirmedDeadlineFilter(filter));
  }
});
