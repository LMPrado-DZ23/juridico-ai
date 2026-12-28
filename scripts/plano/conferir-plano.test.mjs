import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { conferir } from "./conferir-plano.mjs";

const plano = readFileSync(
  new URL("../../docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md", import.meta.url), "utf8",
).replaceAll("\r\n", "\n");
const trocar = (de, para) => {
  assert.ok(plano.includes(de), `trecho de teste ausente: ${de}`);
  return conferir(plano.replace(de, para)).erros.join("\n");
};

test("o plano vigente está completo e coerente", () => {
  assert.deepEqual(conferir(plano).erros, []);
});
test("recusa referência a seção que não existe", () => {
  assert.match(trocar("## 40. ", "Ver §99.9.\n\n## 40. "), /referência quebrada: §99\.9/);
});
test("recusa requisito citado sem definição", () => {
  assert.match(trocar("## 40. ", "Ver RQ-999.\n\n## 40. "), /sem definição: RQ-999/);
});
test("recusa ciclo entre motores", () => {
  assert.match(trocar("  M07 --> M04\n", "  M07 --> M04\n  M04 --> M07\n"), /ciclo/);
});
test("recusa requisito sem teste de aceite", () => {
  const linha = plano.split("\n").find((l) => l.startsWith("| RQ-90 |"));
  const partes = linha.split("|");
  partes[6] = "  ";
  assert.match(trocar(linha, partes.join("|")), /RQ-90 incompleto/);
});
test("recusa rito sem testes próprios", () => {
  assert.match(trocar("| Testes próprios |", "| Outra coisa |"), /TV-01 sem "Testes próprios"/);
});
test("recusa portão desconhecido", () => {
  assert.match(trocar("## 40. ", "Fecha no G-WEB-9.\n\n## 40. "), /portão desconhecido: G-WEB-9/);
});
test("recusa contagem declarada diferente da real", () => {
  assert.match(trocar("| Áreas do Direito | 41 ", "| Áreas do Direito | 34 "), /declara "Áreas do Direito" = 34/);
});
