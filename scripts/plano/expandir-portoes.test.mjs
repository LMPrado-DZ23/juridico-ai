import test from "node:test";
import assert from "node:assert/strict";
import { PORTOES, expandirPortoes } from "./expandir-portoes.mjs";

test("expande portões explícitos separados por e", () => {
  assert.deepEqual(expandirPortoes("G-LOCAL-1 e G-NUVEM"), {
    portoes: ["G-LOCAL-1", "G-NUVEM"],
    ambiguo: false,
    motivo: null,
  });
});

test("expande portões em expressão contextual sem inventar o detalhe", () => {
  assert.deepEqual(expandirPortoes("G-AREA da área do rito, depois do G-TREINO"), {
    portoes: ["G-AREA", "G-TREINO"],
    ambiguo: false,
    motivo: null,
  });
});

test("expande a lista explícita depois de Cada portão", () => {
  const resultado = expandirPortoes(
    "Cada portão com dado novo: PILOTO, FECHAMENTO_PILOTO, G-LOCAL-2",
  );
  assert.deepEqual(resultado.portoes, ["PILOTO", "FECHAMENTO_PILOTO", "G-LOCAL-2"]);
  assert.equal(resultado.ambiguo, false);
});

test("recusa silêncio quando não há portão reconhecido", () => {
  assert.deepEqual(expandirPortoes("depois do G3"), {
    portoes: [],
    ambiguo: true,
    motivo: "nenhum portão reconhecido",
  });
});

test("não duplica um portão citado mais de uma vez", () => {
  assert.deepEqual(expandirPortoes("G-APP-2; G-APP-2 e G-AREA"), {
    portoes: ["G-APP-2", "G-AREA"],
    ambiguo: false,
    motivo: null,
  });
});
