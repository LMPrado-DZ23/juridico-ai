import { z } from "zod";

/** Catálogo informativo. Nenhum provedor possui emissão habilitada neste contrato. */
export const FiscalProviderIdSchema = z.enum(["open_notas", "fiscal_contora"]);
export type FiscalProviderId = z.infer<typeof FiscalProviderIdSchema>;

export const FiscalProviderSelectionSchema = z
  .object({ provedor: FiscalProviderIdSchema.nullable().default(null) })
  .strict();
export type FiscalProviderSelection = z.infer<typeof FiscalProviderSelectionSchema>;

export const fiscalProviderCatalog = {
  open_notas: {
    nome: "Open Notas",
    operacional: false,
  },
  fiscal_contora: {
    nome: "Fiscal Contora",
    operacional: false,
    documentacao: "https://fiscal.contora.com.br/documentacao",
    openapi: "https://fiscal.contora.com.br/openapi/v1.json",
    limitesDocumentados: {
      fonte: "https://fiscal.contora.com.br/documentacao/limites",
      consultadoEm: "2026-12-26",
      plano: "gratuito",
      eventosMensaisProducao: 500,
      eventosMensaisHomologacao: 100,
    },
  },
} as const satisfies Record<
  FiscalProviderId,
  { nome: string; operacional: false; [key: string]: unknown }
>;

/** Selecionar um item do catálogo não autoriza chamadas ou emissão fiscal. */
export function resolveFiscalProvider(input: unknown) {
  const { provedor } = FiscalProviderSelectionSchema.parse(input ?? {});
  if (provedor === null) {
    return { status: "desabilitado", provedor: null } as const;
  }
  return {
    status: "catalogado",
    provedor,
    operacional: fiscalProviderCatalog[provedor].operacional,
  } as const;
}
