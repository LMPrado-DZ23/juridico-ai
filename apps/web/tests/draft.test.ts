import { describe, expect, it } from "vitest";
import {
  ApprovalQueueSchema,
  DraftListSchema,
  ManifestResponseSchema,
  HumanDecisionResponseSchema,
  canExportDraft,
} from "@/modules/legal-documents/contracts/draft";

describe("contratos da fila e da decisão humana", () => {
  it("valida fila sintética e rejeita item sem identificador", () => {
    const fila = ApprovalQueueSchema.parse({
      items: [{ minuta_id: "minuta-sintetica", versao_exata: 3, vinculos_citacao: [] }],
    });

    expect(Array.isArray(fila)).toBe(false);
    expect(ApprovalQueueSchema.safeParse([{ titulo: "sem id" }]).success).toBe(false);
  });

  it("rejeita manifesto ou decisão sem evidência mínima", () => {
    expect(HumanDecisionResponseSchema.safeParse({ hash_trilha: "hash-sintetico" }).success).toBe(
      false,
    );
    expect(
      ManifestResponseSchema.safeParse({ hash_canonico: "hash-sintetico", fontes: [] }).success,
    ).toBe(false);
    expect(DraftListSchema.safeParse([{ title: "sem id", status: "aprovado" }]).success).toBe(
      false,
    );
  });

  it("mantém o portão de exportação fechado por ausência de evidência", () => {
    expect(canExportDraft({ status: "aprovado" })).toBe(false);
    expect(canExportDraft({ status: "aprovado", citationStates: [], exportable: true })).toBe(
      false,
    );
    expect(
      canExportDraft({
        status: "aprovado",
        citationStates: ["CONFIRMADA", "SUBSTITUÍVEL"],
        exportable: true,
      }),
    ).toBe(true);
  });
});
