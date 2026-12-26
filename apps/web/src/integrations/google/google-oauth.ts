import { googleApiClient } from "./google-api-client";
import { GoogleIntegrationError, toGoogleIntegrationError } from "./google-errors";

export const googleOAuth = {
  async startLogin(): Promise<void> {
    try {
      const response = await googleApiClient.startOAuth();
      // A autorização é iniciada somente pela URL emitida pelo backend. Nunca há
      // client_secret, token ou URL fixa no bundle.
      window.location.assign(response.authorization_url);
    } catch (error) {
      throw toGoogleIntegrationError(error);
    }
  },

  async completeCallback(search: string) {
    const params = new URLSearchParams(search);
    const oauthError = params.get("error");
    const code = params.get("code");
    const state = params.get("state");
    window.history.replaceState({}, document.title, window.location.pathname);

    if (oauthError === "access_denied") {
      throw new GoogleIntegrationError("cancelado", "A autorização Google foi cancelada.");
    }
    if (!code || !state) {
      throw new GoogleIntegrationError(
        "redirect",
        "O retorno da autorização Google está incompleto.",
      );
    }
    try {
      return await googleApiClient.completeOAuth(code, state);
    } catch (error) {
      throw toGoogleIntegrationError(error);
    }
  },
};
