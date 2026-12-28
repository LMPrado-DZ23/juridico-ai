import { describe, expect, it } from "vitest";
import {
  parseEvidenceMatrix,
  parseEvidenceSearch,
  parseEvidenceValidation,
} from "@/modules/legal-process/contracts/evidence-connection";

describe("Contrato de transporte de provas", () => {
  it("aceita respostas válidas e rejeita respostas sem os campos obrigatórios", () => {
    expect(parseEvidenceMatrix({ alegacoes: [], provas: [], celulas: [] })).toEqual({
      alegacoes: [],
      provas: [],
      celulas: [],
    });
    expect(() => parseEvidenceMatrix({ alegacoes: [] })).toThrow();
    expect(parseEvidenceSearch({ resultados: [] }).resultados).toEqual([]);
    expect(() => parseEvidenceSearch({})).toThrow();
    expect(() => parseEvidenceValidation({ estado: "inventado" })).toThrow();
  });
});
