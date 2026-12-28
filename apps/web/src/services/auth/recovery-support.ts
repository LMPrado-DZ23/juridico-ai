import { z } from "zod";
import { apiRequest } from "@/services/api-client";

const requestSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pendente", "concluida", "rejeitada", "expirada", "encerrada"]),
});
export type RecoveryRequest = z.infer<typeof requestSchema>;
const createdSchema = z.object({ id: z.string().uuid(), status: z.literal("pendente") });
const codesSchema = z.object({ codigos: z.array(z.string().min(1)).min(1) });

export function generateSupportCodes(userId: string) {
  return apiRequest("/api/v1/seguranca/codigos-recuperacao", {
    method: "POST",
    schema: codesSchema,
    sensitive: true,
    expectedUserId: userId,
  });
}
export function getRecoveryRequest(userId: string) {
  return apiRequest("/api/v1/seguranca/solicitacoes-recuperacao", {
    method: "GET",
    schema: requestSchema.nullable(),
    sensitive: true,
    expectedUserId: userId,
  });
}
export function requestRecovery(userId: string, code: string) {
  return apiRequest("/api/v1/seguranca/solicitacoes-recuperacao", {
    method: "POST",
    body: { codigo: code },
    schema: createdSchema,
    sensitive: true,
    expectedUserId: userId,
  });
}
