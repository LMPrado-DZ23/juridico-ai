import { z } from "zod";

// Proposta W-1 baseada na rota solicitada. A resposta depende de confirmação em W-2.
export const DILIGENCIA_CONTRACT_VERIFIED = false;
export const diligenceModes = ["cnj", "termo", "cnpj", "cep"] as const;
export type DiligenceMode = (typeof diligenceModes)[number];

export function normalizeDiligence(mode: DiligenceMode, raw: string): string | null {
  const value = raw.trim();
  if (mode === "termo") {
    if (value.length < 3 || value.length > 200 || /^\d{11}$/.test(value.replace(/\D/g, "")))
      return null;
    return value;
  }
  const digits = value.replace(/\D/g, "");
  const size = { cnj: 20, cnpj: 14, cep: 8 }[mode];
  return digits.length === size && /^[\d.\-/\s]+$/.test(value) ? digits : null;
}

export const DiligenceRequestSchema = z
  .object({
    modo: z.enum(diligenceModes),
    valor: z.string().min(1).max(200),
    tribunalIndice: z
      .enum(["api_publica_tjgo", "api_publica_tjdft", "api_publica_tjsp", "api_publica_trf1"])
      .optional(),
    conectores: z
      .array(
        z.enum([
          "datajud_cnj",
          "cnj_sgt",
          "querido_diario",
          "imprensa_nacional_dou",
          "portal_transparencia_cgu",
          "dados_gov_br",
          "conecta_gov_br",
          "camara_dados_abertos",
          "senado_dados_abertos",
          "lexml_br",
          "receita_cnpj_publico",
          "brasil_api",
          "viacep",
          "ibge_localidades",
        ]),
      )
      .min(1)
      .max(14)
      .optional(),
  })
  .strict()
  .refine((v) => normalizeDiligence(v.modo, v.valor) === v.valor);

const SourceUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  });
export const DiligenceResponseSchema = z
  .object({
    company_id: z.string().min(1),
    modo: z.enum(diligenceModes),
    resultados: z
      .array(
        z
          .object({
            id: z.string().min(1),
            conector: z.string().min(1),
            titulo: z.string().min(1),
            descricao: z.string().optional(),
            fonte_url: SourceUrlSchema.optional(),
            numero_processo: z.string().optional(),
            movimentos: z
              .array(z.object({ data: z.string().optional(), descricao: z.string() }).strict())
              .optional(),
          })
          .strict(),
      )
      .max(100),
    external_fallback_required: z.boolean(),
  })
  .strict();
export type DiligenceResponse = z.infer<typeof DiligenceResponseSchema>;
