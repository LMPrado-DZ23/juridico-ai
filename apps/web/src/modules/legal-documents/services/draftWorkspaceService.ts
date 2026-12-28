import {
  DraftWorkspaceCreateSchema,
  DraftWorkspaceSaveSchema,
  DraftWorkspaceItemSchema,
  DraftWorkspacePageSchema,
  DraftWorkspaceVersionSchema,
  DraftWorkspaceVersionsPageSchema,
  type DraftWorkspaceCreate,
  type DraftWorkspaceSave,
} from "@dz23/contracts";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";

export type DraftScope = { userId: string; companyId: string; signal?: AbortSignal };
// W-2 deve confirmar as operações e o isolamento antes de habilitar a rota.
export const DRAFT_WORKSPACE_CONTRACT_VERIFIED = false;

function options(scope: DraftScope) {
  if (!scope.userId || !scope.companyId)
    throw new ApiClientError("unauthorized", "Sessão indisponível.", 401);
  return {
    sensitive: true as const,
    expectedUserId: scope.userId,
    signal: scope.signal,
    headers: tenantPrecondition(scope.companyId),
  };
}
function cursorQuery(cursor: string | null) {
  return cursor ? "?" + new URLSearchParams({ cursor }).toString() : "";
}
export const draftWorkspaceService = {
  list(scope: DraftScope, cursor: string | null) {
    const schema = DraftWorkspacePageSchema.refine((p) => p.company_id === scope.companyId);
    return apiRequest("/api/v1/minutas" + cursorQuery(cursor), { ...options(scope), schema });
  },
  versions(scope: DraftScope, id: string, cursor: string | null) {
    const schema = DraftWorkspaceVersionsPageSchema.refine(
      (p) => p.company_id === scope.companyId && p.draft_id === id,
    );
    return apiRequest(
      "/api/v1/minutas/" + encodeURIComponent(id) + "/versoes" + cursorQuery(cursor),
      { ...options(scope), schema },
    );
  },
  create(scope: DraftScope, input: DraftWorkspaceCreate, key: string) {
    const opts = options(scope);
    return apiRequest("/api/v1/minutas", {
      ...opts,
      method: "POST",
      body: DraftWorkspaceCreateSchema.parse(input),
      headers: { ...opts.headers, "Idempotency-Key": key },
      schema: DraftWorkspaceItemSchema.refine((p) => p.company_id === scope.companyId),
    });
  },
  save(scope: DraftScope, id: string, input: DraftWorkspaceSave, key: string) {
    const opts = options(scope);
    return apiRequest("/api/v1/minutas/" + encodeURIComponent(id) + "/versoes", {
      ...opts,
      method: "POST",
      body: DraftWorkspaceSaveSchema.parse(input),
      headers: { ...opts.headers, "Idempotency-Key": key },
      schema: DraftWorkspaceVersionSchema.refine(
        (p) =>
          p.company_id === scope.companyId && p.draft_id === id && p.version > input.base_version,
      ),
    });
  },
};
