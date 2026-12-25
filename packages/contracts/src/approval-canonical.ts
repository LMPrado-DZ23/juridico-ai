import { z } from "zod";
import { CitationStateSchema } from "./citation-state";

const identifier = z
  .string()
  .min(1)
  .refine((s) => s === s.trim());
/** IDs opacos ASCII, com caixa significativa e sem normalizacao.
 * A representacao recebida e a representacao assinada. */
export const ApprovalOpaqueIdSchema = z.string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/);
export const ApprovalHashSchema = z.string().regex(/^[a-f0-9]{64}$/);
const integer = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const timestamp = z
  .string()
  .regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/)
  .refine((s) => {
    const date = new Date(s);
    return Number.isFinite(date.getTime()) && date.toISOString() === s;
  });

/** Proposta v1. Campos derivados da trilha e do hash aprovado ficam fora do payload. */
export const ApprovalCanonicalPayloadV1Schema = z
  .object({
    contrato: z.literal("aprovacao-canonica-v1"),
    company_id: ApprovalOpaqueIdSchema,
    minuta_id: ApprovalOpaqueIdSchema,
    versao: integer,
    texto: z.string(),
    vinculos_citacao: z.array(
      z
        .object({
          citacao: identifier,
          fonte: identifier,
          pagina: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
          versao_fonte: ApprovalOpaqueIdSchema,
          estado: CitationStateSchema,
        })
        .strict(),
    ),
    decisao_humana: z
      .object({
        advogado_oab: identifier,
        teses_descartadas: z.array(identifier),
        instrucao: z.string(),
        alcada_max_centavos: integer,
        politica_alcada_versao: ApprovalOpaqueIdSchema,
        evento_mfa_id: ApprovalOpaqueIdSchema,
        timestamp,
      })
      .strict(),
  })
  .strict();

export type ApprovalCanonicalPayloadV1 = z.infer<
  typeof ApprovalCanonicalPayloadV1Schema
>;

// Comparação por pontos de código Unicode, inclusive caracteres suplementares.
function compareCodePoints(a: string, b: string): number {
  const left = Array.from(a, (c) => c.codePointAt(0)!);
  const right = Array.from(b, (c) => c.codePointAt(0)!);
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    if (left[i] !== right[i]) return left[i]! - right[i]!;
  }
  return left.length - right.length;
}

// Subconjunto JCS de números inteiros seguros e chaves fixas do contrato.
function canonical(value: unknown): string {
  if (typeof value === "string") {
    const normalized = value.normalize("NFC");
    if (/[\uD800-\uDFFF]/u.test(normalized))
      throw new Error("Unicode inválido.");
    return JSON.stringify(normalized);
  }
  if (typeof value === "number" && Number.isSafeInteger(value))
    return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(record[key])}`)
      .join(",")}}`;
  }
  throw new Error("Valor canônico inválido.");
}

export function canonicalizeApprovalV1(input: unknown): string {
  const payload = ApprovalCanonicalPayloadV1Schema.parse(input);
  const teses = payload.decisao_humana.teses_descartadas.map((s) =>
    s.normalize("NFC"),
  );
  if (new Set(teses).size !== teses.length)
    throw new Error("Teses duplicadas.");
  return canonical({
    ...payload,
    decisao_humana: {
      ...payload.decisao_humana,
      teses_descartadas: teses.sort(compareCodePoints),
    },
  });
}

/** Verifica o conteúdo recebido contra o hash da fila e a identidade esperada. */
export async function verifyApprovalV1(
  input: unknown,
  expected: {
    companyId: string;
    minutaId: string;
    versao: number;
    hash: string;
  },
): Promise<ApprovalCanonicalPayloadV1> {
  const payload = ApprovalCanonicalPayloadV1Schema.parse(input);
  if (
    payload.company_id !== expected.companyId ||
    payload.minuta_id !== expected.minutaId ||
    payload.versao !== expected.versao ||
    !ApprovalHashSchema.safeParse(expected.hash).success
  ) {
    throw new Error("Identidade ou hash divergente.");
  }
  const bytes = new TextEncoder().encode(canonicalizeApprovalV1(payload));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  if (hash !== expected.hash) throw new Error("Hash canônico divergente.");
  return payload;
}
