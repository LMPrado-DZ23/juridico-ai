import { test } from "node:test";
import assert from "node:assert/strict";
import {
  KeyOperationCurrentSchema,
  KeyOperationResultSchema,
  KeyOperationSubmitSchema,
  KeyOperationReserveSchema,
  KeyChallengeRequestSchema,
  KeyChallengeSchema,
  KeyMutationSchema,
  KeyOverviewSchema,
} from "../src/tenant-key.ts";

test("exige vínculo do desafio e alvo na reserva", () => {
  const reservation = {
    operacao_id: "123e4567-e89b-42d3-a456-426614174000",
    desafio_id: "desafio-sintetico",
    acao: "apagar",
    provedor: "openai",
  };
  assert.equal(KeyOperationReserveSchema.safeParse(reservation).success, true);
  assert.equal(
    KeyOperationReserveSchema.safeParse({
      ...reservation,
      acao: "cadastrar",
      provedor: "legado",
    }).success,
    false,
  );
  assert.equal(
    KeyOperationReserveSchema.safeParse({
      operacao_id: reservation.operacao_id,
    }).success,
    false,
  );
  assert.equal(
    KeyOperationReserveSchema.safeParse({ ...reservation, chave: "sintetica" })
      .success,
    false,
  );
});

test("valida desafios, operações e resumo sem aceitar campos extras", () => {
  const challenge = {
    desafio_id: "desafio-sintetico",
    usuario_id: "usuario-a",
    empresa_id: "empresa-a",
    acao: "apagar",
    provedor: "openai",
  };
  assert.equal(KeyChallengeSchema.safeParse(challenge).success, true);
  assert.equal(
    KeyChallengeSchema.safeParse({ ...challenge, chave: "sintetica" }).success,
    false,
  );
  assert.equal(
    KeyChallengeRequestSchema.safeParse({
      acao: "cadastrar",
      provedor: "legado",
    }).success,
    false,
  );
  const remove = {
    acao: "apagar",
    provedor: "openai",
    desafio_id: "desafio-sintetico",
    codigo_mfa: "123456",
  };
  assert.equal(KeyMutationSchema.safeParse(remove).success, true);
  assert.equal(
    KeyMutationSchema.safeParse({ ...remove, codigo_mfa: "12345a" }).success,
    false,
  );
  assert.equal(
    KeyMutationSchema.safeParse({ ...remove, chave: "sintetica" }).success,
    false,
  );
  const overview = {
    versao_contrato: 1,
    provedores_permitidos: ["openai"],
    tipos_conta_permitidos: {},
    chaves: [],
  };
  assert.equal(KeyOverviewSchema.safeParse(overview).success, true);
  assert.equal(
    KeyOverviewSchema.safeParse({
      ...overview,
      tipos_conta_permitidos: { openai: ["tipo", "tipo"] },
    }).success,
    false,
  );
  assert.equal(
    KeyOverviewSchema.safeParse({ ...overview, chave: "sintetica" }).success,
    false,
  );
});

const operation = {
  operacao_id: "123e4567-e89b-42d3-a456-426614174000",
  usuario_id: "usuario-a",
  empresa_id: "empresa-a",
  status: "PENDENTE",
};

test("rejeita estado ou identificador de operação inválido", () => {
  assert.equal(KeyOperationResultSchema.safeParse(operation).success, true);
  assert.equal(
    KeyOperationResultSchema.safeParse({ ...operation, status: "LIVRE" })
      .success,
    false,
  );
  assert.equal(
    KeyOperationResultSchema.safeParse({ ...operation, operacao_id: "../id" })
      .success,
    false,
  );
});

test("não aceita segredos ou campos adicionais na consulta de estado", () => {
  const current = {
    usuario_id: "usuario-a",
    empresa_id: "empresa-a",
    bloqueada: true,
    operacao: operation,
  };
  assert.equal(KeyOperationCurrentSchema.safeParse(current).success, true);
  assert.equal(
    KeyOperationCurrentSchema.safeParse({ ...current, chave: "sintetica" })
      .success,
    false,
  );
  assert.equal(
    KeyOperationSubmitSchema.safeParse({
      operacao_id: operation.operacao_id,
      operacao: {},
    }).success,
    false,
  );
});
