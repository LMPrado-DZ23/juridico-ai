import { z } from "zod";

/** Identificadores distintos para motor próprio e serviço comercial. */
export const FiscalProviderIdSchema = z.enum(["open_notas_br", "opennota", "fiscal_contora"]);
export type FiscalProviderId = z.infer<typeof FiscalProviderIdSchema>;

export const FiscalProviderSelectionSchema = z
  .object({ tenantId: z.string().uuid(), provedor: FiscalProviderIdSchema.nullable() })
  .strict();
export type FiscalProviderSelection = z.infer<typeof FiscalProviderSelectionSchema>;

/** Catálogo informativo. A seleção não habilita emissão. */
export const fiscalProviderCatalog = {
  open_notas_br: {
    nome: "open_notas_br",
    categoria: "motor_local",
    prioridade: "principal",
    operacional: false,
    repositorio: "https://github.com/LMPrado-DZ23/open_notas_br",
  },
  opennota: {
    nome: "OpenNota",
    categoria: "api_comercial",
    prioridade: "alternativa",
    operacional: false,
    documentacao: "https://developer.opennota.com.br/",
    planos: "https://opennota.com.br/planos",
  },
  fiscal_contora: {
    nome: "Fiscal Contora",
    categoria: "api_comercial",
    prioridade: "alternativa",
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

/** O tenant autorizado deve vir da identidade validada no servidor. */
export function resolveFiscalProvider(input: unknown, authorizedTenantId: string) {
  const tenant = z.string().uuid().parse(authorizedTenantId).toLowerCase();
  if (input == null) return { status: "desabilitado", provedor: null } as const;
  const selection = FiscalProviderSelectionSchema.parse(input);
  if (selection.tenantId.toLowerCase() !== tenant) throw new Error("tenant_nao_autorizado");
  if (selection.provedor === null) {
    return { status: "desabilitado", provedor: null } as const;
  }
  return {
    status: "catalogado",
    provedor: selection.provedor,
    operacional: fiscalProviderCatalog[selection.provedor].operacional,
  } as const;
}
