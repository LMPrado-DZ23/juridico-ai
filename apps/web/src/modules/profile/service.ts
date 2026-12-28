import {
  PROFILE_EDIT_PATH,
  ProfileEditInputSchema,
  ProfileEditResponseSchema,
} from "@dz23/contracts";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";

import { PROFILE_EDIT_BACKEND_HOMOLOGADO } from "./config";

export type ProfileIdentity = { userId: string; companyId: string };

export class ProfileEditError extends Error {
  constructor(
    readonly kind: "blocked" | "session" | "permission" | "validation" | "offline" | "failure",
  ) {
    super("Não foi possível concluir a alteração do perfil.");
  }
}

export async function updateOwnProfile(
  identity: ProfileIdentity,
  input: unknown,
  signal: AbortSignal,
): Promise<string> {
  if (!PROFILE_EDIT_BACKEND_HOMOLOGADO) throw new ProfileEditError("blocked");
  if (!identity.userId.trim() || !identity.companyId.trim() || signal.aborted)
    throw new ProfileEditError("session");
  const parsed = ProfileEditInputSchema.safeParse(input);
  if (!parsed.success) throw new ProfileEditError("validation");
  try {
    const result = await apiRequest(PROFILE_EDIT_PATH, {
      method: "PATCH",
      body: parsed.data,
      headers: tenantPrecondition(identity.companyId),
      schema: ProfileEditResponseSchema,
      sensitive: true,
      expectedUserId: identity.userId,
      signal,
    });
    if (signal.aborted || result.id !== identity.userId || result.company_id !== identity.companyId)
      throw new ProfileEditError("session");
    return result.full_name;
  } catch (error) {
    if (error instanceof ProfileEditError) throw error;
    if (error instanceof ApiClientError) {
      if (error.kind === "unauthorized" || error.kind === "aborted")
        throw new ProfileEditError("session");
      if (error.kind === "forbidden") throw new ProfileEditError("permission");
      if (error.kind === "validation") throw new ProfileEditError("validation");
      if (error.kind === "offline") throw new ProfileEditError("offline");
    }
    throw new ProfileEditError("failure");
  }
}
