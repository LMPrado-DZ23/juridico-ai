import { z } from "zod";
import { McpToolSchema } from "@/contracts";

export const McpTenantSourceSchema = z.literal("IDENTIDADE_AUTENTICADA");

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
  baseUrl: z.string().url().nullable(),
  tested: z.boolean(),
  lastTestAt: z.string().datetime().nullable(),
  tenantSource: McpTenantSourceSchema,
  tools: z.array(McpToolSchema),
  connections: z.array(McpConnectionViewSchema),
  history: z.array(McpHistoryItemSchema),
});

export type McpOverview = z.infer<typeof McpOverviewSchema>;
