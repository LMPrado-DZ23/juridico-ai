import { z } from "zod";
import { apiRequest } from "@/services/api-client";
import { DATAJUD_CONSULTA_HABILITADA } from "./config";

export const NumeroCnjSchema = z.string().regex(/^\d{20}$/, "Informe os 20 dígitos do número CNJ.");

export function normalizarNumeroCnj(value: string): string {
  // Aceita a formatação usual do CNJ sem descartar letras ou outros caracteres.
  return value.replace(/[.\-\s]/g, "");
}

export const DatajudConsultaResponseSchema = z.object({
  resultados: z.array(z.object({
    numero_processo: NumeroCnjSchema,
    tribunal: z.string().min(1),
    classe: z.string().nullable().optional(),
    orgao_julgador: z.string().nullable().optional(),
    data_ajuizamento: z.string().nullable().optional(),
    movimentos: z.array(z.object({
      nome: z.string().min(1),
      data_hora: z.string().nullable().optional(),
    })),
  })),
});
export type DatajudConsultaResponse = z.infer<typeof DatajudConsultaResponseSchema>;

export async function consultarDatajud(numero: string, userId: string, signal: AbortSignal) {
  const numero_processo = NumeroCnjSchema.parse(normalizarNumeroCnj(numero));
  if (!DATAJUD_CONSULTA_HABILITADA) throw new Error("Consulta DataJud indisponível.");
  return apiRequest("/api/v1/datajud/consulta", {
    method: "POST",
    body: { numero_processo },
    schema: DatajudConsultaResponseSchema,
    sensitive: true,
    expectedUserId: userId,
    signal,
  });
}
