import { z } from "zod";
import { McpToolSchema } from "@/contracts";

export const McpTenantSourceSchema = z.literal("IDENTIDADE_AUTENTICADA");

export const McpBaseUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    const url = new URL(value);
    return (
      url.protocol === "https:" ||
      (url.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(url.hostname))
    );
  }, "A conexão MCP remota precisa usar HTTPS.");

export const McpConnectionViewSchema = z.object({
  id: z.string().min(1),
  client: z.string().min(1),
  scopes: z.array(z.string().min(1)),
  expiresAt: z.string().datetime().nullable(),
  revokedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export const McpHistoryItemSchema = z.object({
  id: z.string().min(1),
  at: z.string().datetime(),
  event: z.string().min(1),
  detail: z.string().min(1),
});

export const McpOverviewSchema = z.object({
  configured: z.boolean(),
  baseUrl: McpBaseUrlSchema.nullable(),
  tested: z.boolean(),
  lastTestAt: z.string().datetime().nullable(),
  tenantSource: McpTenantSourceSchema,
  tools: z.array(McpToolSchema),
  connections: z.array(McpConnectionViewSchema),
  history: z.array(McpHistoryItemSchema),
});

export type McpOverview = z.infer<typeof McpOverviewSchema>;

const McpCasePatchSchema = z
  .object({
    title: z.string().min(1).max(240).optional(),
    process_number: z.string().max(80).nullable().optional(),
    court: z.string().max(120).nullable().optional(),
    court_branch: z.string().max(160).nullable().optional(),
    status: z.string().min(1).max(40).nullable().optional(),
    priority: z.string().max(40).nullable().optional(),
    client_id: z.string().max(120).nullable().optional(),
    class_id: z.string().max(120).nullable().optional(),
    subject_id: z.string().max(120).nullable().optional(),
    responsible_user_id: z.string().max(120).nullable().optional(),
    value: z.number().int().nonnegative().nullable().optional(),
    description: z.string().max(20_000).nullable().optional(),
    area: z.string().max(120).nullable().optional(),
  })
  .strict()
  .refine((patch) => Object.keys(patch).length > 0, "Informe ao menos um campo para atualizar.");

export const McpOperationFormRequestSchema = z
  .object({
    tool: z.enum(["consultar_processo", "atualizar_processo"]),
    input: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("consulta"), case_id: z.string().uuid() }).strict(),
      z
        .object({
          kind: z.literal("atualizacao"),
          case_id: z.string().uuid(),
          patch: McpCasePatchSchema,
        })
        .strict(),
    ]),
    idempotencyKey: z.string().uuid(),
  })
  .strict()
  .refine(
    (request) =>
      (request.tool === "consultar_processo" && request.input.kind === "consulta") ||
      (request.tool === "atualizar_processo" && request.input.kind === "atualizacao"),
    "A entrada não corresponde à ferramenta selecionada.",
  );

export const McpOperationResponseSchema = z.object({
  operation_id: z.string().uuid(),
  tool: z.enum(["consultar_processo", "atualizar_processo"]),
  status: z.literal("SUCCEEDED"),
  replayed: z.boolean(),
  input_hash: z.string().regex(/^[a-f0-9]{64}$/),
  output_hash: z.string().regex(/^[a-f0-9]{64}$/),
  result: z.object({ case: z.record(z.string(), z.unknown()) }).strict(),
});

export type McpOperationFormRequest = z.infer<typeof McpOperationFormRequestSchema>;
export type McpOperationResponse = z.infer<typeof McpOperationResponseSchema>;
