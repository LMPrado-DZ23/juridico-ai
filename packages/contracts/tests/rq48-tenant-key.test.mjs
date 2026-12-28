import test from "node:test";
import assert from "node:assert/strict";
import {
  KeyChallengeRequestSchema,
  KeyMutationSchema,
  KeyOverviewSchema,
  KeyViewSchema,
} from "../src/tenant-key.ts";

test("RQ48 limita a leitura a metadados e rejeita duplicatas", () => {
  const key = { provedor: "openai", ultimos_quatro: "aB12" };
  assert.equal(KeyViewSchema.safeParse(key).success, true);
  assert.equal(KeyViewSchema.safeParse({ ...key, chave: "ficticia" }).success, false);
  const overview = { versao_contrato: 1, provedores_permitidos: ["openai"], tipos_conta_permitidos: {}, chaves: [key] };
  assert.equal(KeyOverviewSchema.safeParse(overview).success, true);
  assert.equal(KeyOverviewSchema.safeParse({ ...overview, chaves: [key, key] }).success, false);
  assert.equal(KeyOverviewSchema.safeParse({ ...overview, provedores_permitidos: ["openai", "openai"] }).success, false);
});

test("RQ48 permite excluir provedor histórico e restringe novas chaves", () => {
  assert.equal(KeyChallengeRequestSchema.safeParse({ acao: "apagar", provedor: "legado" }).success, true);
  assert.equal(KeyChallengeRequestSchema.safeParse({ acao: "cadastrar", provedor: "legado" }).success, false);
  assert.equal(KeyChallengeRequestSchema.safeParse({ acao: "cadastrar", provedor: "openai", url: "https://example.org" }).success, false);
});

test("RQ48 exige desafio, MFA e aceite para gravar", () => {
  const mutation = {
    acao: "cadastrar", provedor: "openai", desafio_id: "desafio-sintetico", codigo_mfa: "123456", chave: "chave-sintetica",
    aceite_lgpd: { tipo_conta: "api", sem_treinamento: true, retencao: true, contrato: true, transferencia: true },
  };
  assert.equal(KeyMutationSchema.safeParse(mutation).success, true);
  for (const change of [{ codigo_mfa: "" }, { desafio_id: "" }, { aceite_lgpd: undefined }, { chave: "chave\nsintetica" }, { empresa_id: "outra" }]) {
    assert.equal(KeyMutationSchema.safeParse({ ...mutation, ...change }).success, false);
  }
  assert.equal(KeyMutationSchema.safeParse({ acao: "apagar", provedor: "legado", desafio_id: "desafio", codigo_mfa: "123456" }).success, true);
});
