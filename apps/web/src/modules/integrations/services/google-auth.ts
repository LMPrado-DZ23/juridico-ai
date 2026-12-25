export const googleAuthService = {
  async getAuthUrl(): Promise<string> {
    throw new Error("Integração Google Workspace em configuração. Disponível em breve.");
  },

  async handleCallback(_code: string) {
    throw new Error("Integração Google Workspace em configuração. Disponível em breve.");
  },
};
