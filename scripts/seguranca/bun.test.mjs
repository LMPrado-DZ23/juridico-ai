import test from "node:test";
import assert from "node:assert/strict";
import { lerBun } from "./inventario.mjs";
test("Bun preserva strings com vírgulas e bloqueia licença ausente", () => {
  const itens = lerBun('{"lockfileVersion":1,"packages":{"a":["a@1.0.0","",{"nota":",]"},],},}');
  assert.equal(itens[0].nome, "a");
  assert.equal(itens[0].licenca.estado, "DESCONHECIDA");
});
test("origem por URL não é publicada como versão", () => {
  const itens = lerBun('{"lockfileVersion":1,"packages":{"a":["a@https://exemplo.invalid/a"],}}');
  assert.match(itens[0].versao, /^origem-[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(itens), /https/);
});
test("rejeita lock Bun inválido", () => {
  for (const s of ['{}', '{"lockfileVersion":1,"packages":{"a":[]}}'])
    assert.throws(() => lerBun(s));
});
