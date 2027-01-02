import test from "node:test";
import assert from "node:assert/strict";
import { gerarManifesto } from "./manifesto-inventario.mjs";
const sha = "a".repeat(40);
const inventario = Buffer.from(JSON.stringify({ formato:"dz23-inventario-lockfiles", versao:1 }));
const bom = Buffer.from(JSON.stringify({ bomFormat:"CycloneDX", specVersion:"1.5",
  metadata:{ properties:[{ name:"dz23:commit:sha", value:sha }] } }));
test("vincula bytes de ambos os artefatos ao SHA", () => {
  const m = gerarManifesto(sha, inventario, bom);
  assert.equal(m.sha, sha);
  assert.match(m.artefatos.inventario.sha256, /^[0-9a-f]{64}$/);
  assert.notEqual(m.artefatos.inventario.sha256, gerarManifesto(sha,
    Buffer.from(inventario.toString() + " "), bom).artefatos.inventario.sha256);
});
test("recusa SHA ausente ou divergente e documentos inválidos", () => {
  assert.throws(() => gerarManifesto("", inventario, bom));
  assert.throws(() => gerarManifesto("b".repeat(40), inventario, bom));
  assert.throws(() => gerarManifesto(sha, Buffer.from("{}"), bom));
  assert.throws(() => gerarManifesto(sha, inventario, Buffer.from("{}")));
});
