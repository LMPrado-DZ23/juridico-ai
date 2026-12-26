import {
  PUSH_PREFERENCES_PATH,
  PushStatusRequestSchema,
  PushStatusSchema,
  PushSaveSchema,
  PushRemoveSchema,
  PushMutationResultSchema,
} from "@dz23/contracts";
import { apiRequest } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import { PushOwnershipConflict, type PushPort, type PushPreferences } from "./push";

import { PUSH_BACKEND_HOMOLOGADO } from "./push-service-config";
export { PUSH_BACKEND_HOMOLOGADO } from "./push-service-config";

export function createPushService(userId: string, companyId: string) {
  function requireScope(signal: AbortSignal) {
    if (!PUSH_BACKEND_HOMOLOGADO || !userId.trim() || !companyId.trim() || signal.aborted)
      throw new Error("Conexão de notificações indisponível.");
  }
  function checkScope(result: { userId: string; companyId: string }) {
    if (result.userId !== userId || result.companyId !== companyId)
      throw new Error("A sessão de notificações mudou.");
  }
  return {
    async getStatus(endpoint: string | null, signal: AbortSignal) {
      requireScope(signal);
      const body = PushStatusRequestSchema.parse({ endpoint });
      const result = await apiRequest(PUSH_PREFERENCES_PATH + "/estado", {
        method: "POST",
        body,
        schema: PushStatusSchema,
        headers: tenantPrecondition(companyId),
        sensitive: true,
        expectedUserId: userId,
        signal,
      });
      checkScope(result);
      if (!endpoint && result.enabled) throw new Error("Estado de inscrição inválido.");
      return result;
    },
    createPort(publicVapidKey: string): PushPort {
      return {
        publicVapidKey,
        async saveSubscription(
          subscription: PushSubscriptionJSON,
          preferences: PushPreferences,
          signal: AbortSignal,
        ) {
          requireScope(signal);
          const body = PushSaveSchema.parse({ subscription, preferences });
          try {
            const result = await apiRequest(PUSH_PREFERENCES_PATH + "/inscricoes", {
              method: "PUT",
              body,
              schema: PushMutationResultSchema,
              headers: tenantPrecondition(companyId),
              sensitive: true,
              expectedUserId: userId,
              signal,
            });
            checkScope(result);
          } catch (error) {
            // Somente este conflito é reservado pelo contrato proposto à titularidade.
            if (
              typeof error === "object" &&
              error !== null &&
              "status" in error &&
              error.status === 409 &&
              "kind" in error &&
              error.kind === "conflict"
            )
              throw new PushOwnershipConflict("Inscrição pertence a outra identidade.");
            throw error;
          }
        },
        async removeSubscription(endpoint: string, signal: AbortSignal) {
          requireScope(signal);
          const body = PushRemoveSchema.parse({ endpoint });
          const result = await apiRequest(PUSH_PREFERENCES_PATH + "/inscricoes", {
            method: "DELETE",
            body,
            schema: PushMutationResultSchema,
            headers: tenantPrecondition(companyId),
            sensitive: true,
            expectedUserId: userId,
            signal,
          });
          checkScope(result);
        },
      };
    },
  };
}
