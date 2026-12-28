import { PilotProfileSchema, PILOT_PROFILE_PATH } from "@dz23/contracts";
import { apiRequest, ApiClientError } from "@/services/api-client";

export const authService = {
  // Não recebe empresa ou papel do cliente. O id esperado só verifica a identidade retornada.
  async getProfile(expectedUserId: string) {
    const profile = await apiRequest(PILOT_PROFILE_PATH, { schema: PilotProfileSchema });
    if (profile.id !== expectedUserId) {
      throw new ApiClientError(
        "unauthorized",
        "A identidade do perfil não corresponde à sessão.",
        401,
      );
    }
    return profile;
  },
};
