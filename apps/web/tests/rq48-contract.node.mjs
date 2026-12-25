import test from "node:test";
import assert from "node:assert/strict";
import {
  aiKeyRequestSchema,
  aiKeyResponseSchema,
  podeExibirAdminChaveIa,
  extrairPapelEmpresa,
} from "../src/modules/ai-keys/contract.ts";
test("resposta aceita apenas metadados e sufixo", () => {
  const valid = { status: "configurada", ultimos4: "aB12" };
  assert.equal(aiKeyResponseSchema.safeParse(valid).success, true);
  for (const value of [
    { ...valid, chave: "segredo-ficticio" },
    { ...valid, empresa_id: "outra" },
    { ...valid, ultimos4: "abcdef" },
    { ...valid, ultimos4: null },
    { status: "ausente", ultimos4: "aB12" },
  ])
    assert.equal(aiKeyResponseSchema.safeParse(value).success, false);
});
test("cada operação exige MFA e consentimento", () => {
  for (const operacao of ["cadastrar", "substituir", "testar", "revogar"]) {
    const payload = {
      operacao,
      mfa_prova: "prova-ficticia",
      consentimento_conta_api: true,
      conta_api: "conta-ficticia",
      ...(["cadastrar", "substituir"].includes(operacao) ? { chave: "chave-ficticia" } : {}),
    };
    assert.equal(aiKeyRequestSchema.safeParse(payload).success, true);
    for (const change of [
      { mfa_prova: "" },
      { mfa_prova: " " },
      { conta_api: " " },
      { consentimento_conta_api: false },
      { empresa_id: "outra" },
    ])
      assert.equal(aiKeyRequestSchema.safeParse({ ...payload, ...change }).success, false);
  }
});
test("papel e sessão falham fechados", () => {
  const session = {
    isAuthenticated: true,
    loading: false,
    hasProfileError: false,
    roleName: extrairPapelEmpresa({ role: { name: "admin_empresa" } }),
  };
  assert.equal(podeExibirAdminChaveIa(session), true);
  for (const change of [
    { isAuthenticated: false },
    { loading: true },
    { hasProfileError: true },
    { roleName: "SUPER_ADMIN" },
    { roleName: extrairPapelEmpresa({}) },
  ])
    assert.equal(podeExibirAdminChaveIa({ ...session, ...change }), false);
});
