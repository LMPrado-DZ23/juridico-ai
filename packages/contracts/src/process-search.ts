import { z } from "zod";

/** Consulta somente leitura. A empresa é determinada pela sessão no servidor. */
export const PROCESS_SEARCH_CONTRACT = {
  path: "/api/v1/casos/busca",
  method: "POST",
  scope: "casos:read",
  readOnly: true,
  clientLimit: 8,
  maximumLimit: 100,
} as const;

export const ProcessSearchRequestSchema = z
  .object({
    term: z
      .string()
      .trim()
      .min(3)
      .max(120)
      .refine(
        (value) =>
          !Array.from(value).some((character) => {
            const code = character.charCodeAt(0);
            return code < 32 || code === 127;
          }),
        "O termo contém caracteres de controle.",
      ),
    limit: z
      .number()
      .int()
      .min(1)
      .max(PROCESS_SEARCH_CONTRACT.maximumLimit)
      .default(8),
  })
  .strict();

export const ProcessSearchResponseSchema = z
  .object({
    items: z
      .array(
        z.object({
          id: z.string().uuid(),
          title: z.string(),
          process_number: z.string().nullable(),
        }),
      )
      .max(PROCESS_SEARCH_CONTRACT.maximumLimit),
    total: z.number().int().nonnegative(),
  })
  .strict()
  .refine(
    (value) => value.total >= value.items.length,
    "Total incompatível com os resultados.",
  );
