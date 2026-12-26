import assert from "node:assert/strict";
import test from "node:test";

import {
  fiscalProviderCatalog,
  FiscalProviderSelectionSchema,
  resolveFiscalProvider,
} from "../src/fiscal.ts";

test("sem configuração o provedor permanece desabilitado", () => {
  assert.deepEqual(resolveFiscalProvider(undefined), { status: "desabilitado", provedor: null });
  assert.deepEqual(resolveFiscalProvider({}), { status: "desabilitado", provedor: null });
});

test("seleção de catálogo não habilita emissão", () => {
  for (const provedor of ["open_notas", "fiscal_contora"]) {
    assert.deepEqual(resolveFiscalProvider({ provedor }), {
      status: "catalogado",
      provedor,
      operacional: false,
    });
  }
});

test("rejeita provedor desconhecido e dados sensíveis na seleção", () => {
  assert.equal(FiscalProviderSelectionSchema.safeParse({ provedor: "outro" }).success, false);
  assert.equal(
    FiscalProviderSelectionSchema.safeParse({ provedor: "fiscal_contora", token: "teste" }).success,
    false,
  );
});

test("cotas informativas mantêm produção e homologação separadas", () => {
  const limites = fiscalProviderCatalog.fiscal_contora.limitesDocumentados;
  assert.equal(limites.eventosMensaisProducao, 500);
  assert.equal(limites.eventosMensaisHomologacao, 100);
  assert.match(limites.fonte, /^https:\/\/fiscal\.contora\.com\.br\//);
});
