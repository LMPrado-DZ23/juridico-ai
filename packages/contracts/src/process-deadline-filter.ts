import { z } from "zod";

/**
 * Proposta FE-04-02, ainda não verificada contra a API.
 * O filtro seleciona processos por prazo confirmado, inclusive nas duas datas.
 * Cada limite é uma data civil gregoriana, sem horário ou fuso.
 * A ausência do filtro representa a consulta sem restrição de prazo.
 */
function isCivilDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) return false;
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= (days[month - 1] ?? 0);
}

export const ProcessDeadlineCivilDateSchema = z
  .string()
  .refine(isCivilDate, "Informe uma data civil válida em YYYY-MM-DD.");

// Um objeto presente representa um filtro ativo e exige pelo menos um limite.
export const ProcessConfirmedDeadlineFilterSchema = z
  .object({
    prazo_confirmado_de: ProcessDeadlineCivilDateSchema.optional(),
    prazo_confirmado_ate: ProcessDeadlineCivilDateSchema.optional(),
  })
  .strict()
  .refine(
    (value) => value.prazo_confirmado_de !== undefined || value.prazo_confirmado_ate !== undefined,
    "Informe ao menos um limite para ativar o filtro.",
  )
  .refine(
    (value) =>
      !value.prazo_confirmado_de ||
      !value.prazo_confirmado_ate ||
      value.prazo_confirmado_de <= value.prazo_confirmado_ate,
    "O início deve ser anterior ou igual ao fim.",
  );

type DeadlineBounds = z.infer<typeof ProcessConfirmedDeadlineFilterSchema>;
// A tipagem também exige ao menos um limite quando o filtro está ativo.
export type ProcessConfirmedDeadlineFilter = DeadlineBounds &
  ({ prazo_confirmado_de: string } | { prazo_confirmado_ate: string });

/** Serializa somente limites validados. undefined omite o filtro da consulta. */
export function serializeProcessConfirmedDeadlineFilter(
  filter?: ProcessConfirmedDeadlineFilter,
): URLSearchParams {
  const params = new URLSearchParams();
  if (filter === undefined) return params;
  const validated = ProcessConfirmedDeadlineFilterSchema.parse(filter);
  if (validated.prazo_confirmado_de !== undefined)
    params.set("prazo_confirmado_de", validated.prazo_confirmado_de);
  if (validated.prazo_confirmado_ate !== undefined)
    params.set("prazo_confirmado_ate", validated.prazo_confirmado_ate);
  return params;
}
