import test from "node:test";
import assert from "node:assert/strict";
import { KeyViewSchema, KeyMutationSchema } from "../../../packages/contracts/src/tenant-key.ts";
import { podeExibirAdminChaveIa, extrairPapelEmpresa } from "../src/modules/ai-keys/contract.ts";

test("resposta aceita apenas metadados e sufixo", () => {
  const view = { provedor: "openai", ultimos_quatro: "aB12" };
  assert.equal(KeyViewSchema.safeParse(view).success, true);
  for (const change of [
    { chave: "segredo-ficticio" },
    { empresa_id: "outra" },
    { ultimos_quatro: "abcdef" },
  ]) {
    assert.equal(KeyViewSchema.safeParse({ ...view, ...change }).success, false);
  }
});
test("exclusão exige desafio e MFA sem identificador de empresa", () => {
  const payload = {
    acao: "apagar",
    provedor: "openai",
    desafio_id: "desafio",
    codigo_mfa: "123456",
  };
  assert.equal(KeyMutationSchema.safeParse(payload).success, true);
  for (const change of [
    { desafio_id: "" },
    { codigo_mfa: "" },
    { empresa_id: "outra" },
    { chave: "indevida" },
  ]) {
    assert.equal(KeyMutationSchema.safeParse({ ...payload, ...change }).success, false);
  }
});
test("papel e sessão falham fechados", () => {
  const session = {
    isAuthenticated: true,
    loading: false,
    hasProfileError: false,
    userId: "usuario",
    companyId: "empresa",
    roleName: extrairPapelEmpresa({ role: { name: "admin_empresa" } }),
  };
  assert.equal(podeExibirAdminChaveIa(session), true);
  for (const change of [
    { isAuthenticated: false },
    { loading: true },
    { hasProfileError: true },
    { roleName: "SUPER_ADMIN" },
    { roleName: extrairPapelEmpresa({}) },
    { companyId: null },
  ]) {
    assert.equal(podeExibirAdminChaveIa({ ...session, ...change }), false);
  }
});
