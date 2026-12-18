import { describe, expect, it } from "vitest";
import {
  MatrizPayloadSchema,
  PesquisaResponseSchema,
  ValidatorResultSchema,
} from "@/modules/legal-process/contracts/evidence-matrix";

describe("contratos da matriz de provas", () => {
  it("aceita matriz com alegação, prova, célula e citação do validador", () => {
    const payload = MatrizPayloadSchema.parse({
      alegacoes: [{ id: "a-1", texto: "Alegação sintética" }],
      provas: [{ id: "p-1", titulo: "Documento sintético", peca: "Petição" }],
      celulas: [
        {
          alegacao_id: "a-1",
          prova_id: "p-1",
          estado: "documentado",
          justificativa: "Página referenciada pelo servidor",
          pagina: 3,
        },
      ],
      citacoes: [
        { id: "c-1", texto: "Trecho sintético", estado: "NAO_CONFIRMADA", motivo: "Sem validação" },
      ],
      autos_incompletos: "Autos incompletos: uma página pendente.",
    });

    expect(payload.celulas[0]?.estado).toBe("documentado");
    expect(payload.citacoes?.[0]?.estado).toBe("NAO_CONFIRMADA");
  });

  it("rejeita estado de prova desconhecido", () => {
    const resultado = MatrizPayloadSchema.safeParse({
      alegacoes: [{ id: "a-1", texto: "Alegação" }],
      provas: [{ id: "p-1", titulo: "Prova" }],
      celulas: [{ alegacao_id: "a-1", prova_id: "p-1", estado: "confirmada" }],
    });
    expect(resultado.success).toBe(false);
  });

  it("aceita apenas estados definidos pelo validador", () => {
    expect(ValidatorResultSchema.parse({ estado: "CONFIRMADA" }).estado).toBe("CONFIRMADA");
    expect(ValidatorResultSchema.safeParse({ estado: "APROVADA" }).success).toBe(false);
  });

  it("valida a forma da pesquisa autorizada", () => {
    expect(PesquisaResponseSchema.parse({ resultados: [] }).resultados).toEqual([]);
    expect(PesquisaResponseSchema.safeParse({ resultados: [{ titulo: "sem id" }] }).success).toBe(
      false,
    );
  });
});
