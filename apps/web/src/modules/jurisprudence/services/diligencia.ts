import { apiRequest } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import {
  DiligenceRequestSchema,
  DiligenceResponseSchema,
  type DiligenceMode,
} from "../contracts/diligencia";

export function queryDiligence(
  scope: { userId: string; companyId: string; signal?: AbortSignal },
  mode: DiligenceMode,
  value: string,
) {
  if (!scope.userId || !scope.companyId) throw new Error("Sessão indisponível.");
  const body = DiligenceRequestSchema.parse({ modo: mode, valor: value });
  return apiRequest("/api/diligencia", {
    method: "POST",
    body,
    sensitive: true,
    expectedUserId: scope.userId,
    signal: scope.signal,
    headers: tenantPrecondition(scope.companyId),
    schema: DiligenceResponseSchema.refine(
      (data) =>
        data.company_id === scope.companyId &&
        data.modo === mode &&
        data.valor_consultado === value,
    ),
  });
}
