import { PilotProfileSchema, PILOT_PROFILE_PATH } from "@dz23/contracts";
import { apiRequest, ApiClientError } from "@/services/api-client";

export const authService = {
  // Não recebe empresa ou papel do cliente. O id esperado só verifica a identidade retornada.
  async getProfile(expectedUserId: string) {
    const profile = await apiRequest(PILOT_PROFILE_PATH, {
      schema: PilotProfileSchema,
      expectedUserId,
    }).catch((error: unknown) => {
      // O contrato W2 pode ainda não estar publicado. A sessão permanece válida.
      if (
        error instanceof ApiClientError &&
        (error.status === 404 || error.status === 503 || error.kind === "server")
      ) {
        throw new ApiClientError(
          "unavailable",
          "O serviço de perfil ainda está indisponível.",
          error.status,
        );
      }
      throw error;
    });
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
