import assert from "node:assert/strict";
import test from "node:test";

import {
  fiscalProviderCatalog,
  FiscalProviderSelectionSchema,
  resolveFiscalProvider,
} from "../src/fiscal.ts";

const tenant = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";

test("sem seleção explícita permanece desabilitado", () => {
  assert.deepEqual(resolveFiscalProvider(undefined, tenant), {
    status: "desabilitado", provedor: null,
  });
  assert.deepEqual(resolveFiscalProvider({ tenantId: tenant, provedor: null }, tenant), {
    status: "desabilitado", provedor: null,
  });
});

test("seleção é por tenant e não habilita emissão", () => {
  for (const provedor of ["open_notas_br", "opennota", "fiscal_contora"]) {
    assert.deepEqual(resolveFiscalProvider({ tenantId: tenant, provedor }, tenant), {
      status: "catalogado", provedor, operacional: false,
    });
    assert.throws(() => resolveFiscalProvider({ tenantId: other, provedor }, tenant));
  }
});

test("identificadores ambíguos e segredos são recusados", () => {
  for (const input of [
    { tenantId: tenant, provedor: "open_notas" },
    { tenantId: tenant, provedor: "opennota", token: "sintetico" },
    { provedor: "opennota" },
  ]) assert.equal(FiscalProviderSelectionSchema.safeParse(input).success, false);
});

test("catálogo distingue motor local, alternativas e cotas", () => {
  assert.equal(fiscalProviderCatalog.open_notas_br.categoria, "motor_local");
  assert.equal(fiscalProviderCatalog.open_notas_br.prioridade, "principal");
  assert.equal(fiscalProviderCatalog.opennota.categoria, "api_comercial");
  const limites = fiscalProviderCatalog.fiscal_contora.limitesDocumentados;
  assert.equal(limites.eventosMensaisProducao, 500);
  assert.equal(limites.eventosMensaisHomologacao, 100);
});
