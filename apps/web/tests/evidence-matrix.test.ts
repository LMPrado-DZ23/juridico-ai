import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CitationStateSchema } from "@dz23/contracts";
import {
  MatrizPayloadSchema,
  PesquisaResponseSchema,
  ValidatorResultSchema,
} from "@/modules/legal-process/contracts/evidence-matrix";
import {
  evaluateEvidenceExportGate,
  resolveInventoryStatus,
} from "@/modules/legal-process/services/evidence-export-gate";

const evidenceMatrixSource = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/components/EvidenceMatrixTab.tsx"),
  "utf8",
);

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
        { id: "c-1", texto: "Trecho sintético", estado: "NÃO CONFIRMADA", motivo: "Sem validação" },
      ],
      autos_incompletos: "Autos incompletos: uma página pendente.",
    });

    expect(payload.celulas[0]?.estado).toBe("documentado");
    expect(payload.citacoes?.[0]?.estado).toBe("NÃO CONFIRMADA");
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
    for (const estado of CitationStateSchema.options) {
      expect(ValidatorResultSchema.parse({ estado }).estado).toBe(estado);
    }
    expect(ValidatorResultSchema.safeParse({ estado: "NAO_CONFIRMADA" }).success).toBe(false);
    expect(ValidatorResultSchema.safeParse({ estado: "APROVADA" }).success).toBe(false);
  });

  it("apresenta os estados do contrato compartilhado sem confirmação manual na interface", () => {
    for (const estado of CitationStateSchema.options) {
      expect(evidenceMatrixSource).toContain(`valor: "${estado}"`);
    }

    expect(evidenceMatrixSource).toContain("schema: ValidatorResultSchema");
    expect(evidenceMatrixSource).toContain("setValidacao(resultado)");
    expect(evidenceMatrixSource).not.toMatch(/setValidacao\(\s*\{\s*estado\s*:/);
  });

  it("valida a forma da pesquisa autorizada", () => {
    expect(PesquisaResponseSchema.parse({ resultados: [] }).resultados).toEqual([]);
    expect(PesquisaResponseSchema.safeParse({ resultados: [{ titulo: "sem id" }] }).success).toBe(
      false,
    );
  });
});

describe("portão de exportação da matriz de provas", () => {
  it("distingue inventário confirmado, incompleto e sem estado informado", () => {
    expect(resolveInventoryStatus(true, null)).toBe("completo");
    expect(resolveInventoryStatus(true, "Uma página ainda aguarda contabilização.")).toBe(
      "incompleto",
    );
    expect(resolveInventoryStatus(false)).toBe("desconhecido");
  });

  it("bloqueia uma citação confirmada quando o inventário informa autos incompletos", () => {
    const gate = evaluateEvidenceExportGate(["CONFIRMADA"], "incompleto");

    expect(gate.canExport).toBe(false);
    expect(gate.inventoryBlocked).toBe(true);
  });

  it("bloqueia quando a resposta não confirma o estado do inventário", () => {
    const gate = evaluateEvidenceExportGate(["CONFIRMADA"], "desconhecido");

    expect(gate.canExport).toBe(false);
    expect(gate.inventoryBlocked).toBe(true);
  });

  it("permite o portão somente com inventário explicitamente completo e citações liberadas", () => {
    const gate = evaluateEvidenceExportGate(["CONFIRMADA"], "completo");

    expect(gate.canExport).toBe(true);
    expect(gate.inventoryBlocked).toBe(false);
  });

  it("mantém os estados bloqueantes do validador mesmo com inventário completo", () => {
    const gate = evaluateEvidenceExportGate(["NÃO CONFIRMADA"], "completo");

    expect(gate.canExport).toBe(false);
    expect(gate.releaseRequired).toBe(true);
  });

  it("não libera o portão sem estado de citação retornado pelo validador", () => {
    const gate = evaluateEvidenceExportGate([], "completo");

    expect(gate.canExport).toBe(false);
    expect(gate.citationStateMissing).toBe(true);
  });
});
