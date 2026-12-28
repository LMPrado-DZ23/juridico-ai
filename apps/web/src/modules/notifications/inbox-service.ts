import {
  NotificationIdSchema,
  NotificationPageSchema,
  NotificationReadSchema,
  NOTIFICATION_INBOX_PATH,
} from "@dz23/contracts";
import { apiRequest } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import type { InboxPort } from "./NotificationInbox";
import { INBOX_BACKEND_HOMOLOGADO } from "./inbox-config";
export { INBOX_BACKEND_HOMOLOGADO } from "./inbox-config";

// O contrato é uma proposta de W-1. W-2 deve confirmar a rota e os testes de isolamento.

export function createInboxPort(userId: string, companyId: string): InboxPort {
  function requireBackend(signal: AbortSignal) {
    if (!INBOX_BACKEND_HOMOLOGADO || !userId.trim() || !companyId.trim() || signal.aborted) {
      throw new Error("A conexão de avisos ainda não foi homologada.");
    }
  }
  function checkScope(result: { userId: string; companyId: string }) {
    if (result.userId !== userId || result.companyId !== companyId) {
      throw new Error("A identidade dos avisos mudou.");
    }
  }
  return {
    async list(cursor, signal) {
      requireBackend(signal);
      const query = cursor ? "?" + new URLSearchParams({ cursor }).toString() : "";
      const result = await apiRequest(NOTIFICATION_INBOX_PATH + query, {
        schema: NotificationPageSchema,
        headers: tenantPrecondition(companyId),
        sensitive: true,
        expectedUserId: userId,
        signal,
      });
      checkScope(result);
      return { items: result.items, next: result.next };
    },
    async markRead(id, signal) {
      requireBackend(signal);
      const validId = NotificationIdSchema.parse(id);
      const result = await apiRequest(NOTIFICATION_INBOX_PATH + "/" + validId + "/lido", {
        method: "PATCH",
        schema: NotificationReadSchema,
        headers: tenantPrecondition(companyId),
        sensitive: true,
        expectedUserId: userId,
        signal,
      });
      checkScope(result);
      if (result.id !== validId) throw new Error("Resposta de aviso inválida.");
    },
  };
}
