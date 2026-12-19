import type { SupabaseClient } from "@supabase/supabase-js";

const PROJURIS_API_BASE = "https://api.projurisadv.com.br/adv-service/";
const PROJURIS_AUTH_URL = "https://apigw.projurisadv.com.br/auth/token";

export class ProjurisClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private expiresAt: Date | null = null;
  private companyId: string;
  private supabase: SupabaseClient;

  constructor(companyId: string, supabaseClient: SupabaseClient) {
    this.companyId = companyId;
    this.supabase = supabaseClient;
  }

  async authenticate() {
    const { data: settings, error } = await this.supabase
      .from("projuris_settings")
      .select("*")
      .eq("company_id", this.companyId)
      .single();

    if (error || !settings) throw new Error("Projuris settings not found");

    if (
      settings.access_token &&
      settings.expires_at &&
      new Date(settings.expires_at) > new Date()
    ) {
      this.accessToken = settings.access_token;
      this.refreshToken = settings.refresh_token;
      return;
    }

    if (settings.refresh_token) {
      await this.refreshAuthToken(settings.refresh_token, settings.api_key, settings.api_secret);
    } else {
      await this.getInitialToken(settings.api_key, settings.api_secret);
    }
  }

  private async getInitialToken(_apiKey: string, _apiSecret: string) {
    throw new Error("Integração Projuris em configuração. Disponível em breve.");
  }

  private async refreshAuthToken(refreshToken: string, apiKey: string, apiSecret: string) {
    const response = await fetch(PROJURIS_AUTH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: apiKey,
        client_secret: apiSecret,
      }),
    });

    if (!response.ok) throw new Error("Failed to refresh Projuris token");

    const data = await response.json();
    await this.updateTokens(data);
  }

  private async updateTokens(data: {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  }) {
    this.accessToken = data.access_token;
    this.refreshToken = data.refresh_token ?? null;
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + data.expires_in);
    this.expiresAt = expiresAt;

    await this.supabase
      .from("projuris_settings")
      .update({
        access_token: this.accessToken,
        refresh_token: this.refreshToken,
        expires_at: this.expiresAt.toISOString(),
      })
      .eq("company_id", this.companyId);
  }

  async request(path: string, options: RequestInit = {}) {
    await this.authenticate();

    const response = await fetch(`${PROJURIS_API_BASE}${path}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Projuris API Error: ${response.statusText} ${JSON.stringify(errorData)}`);
    }

    return response.json();
  }

  // Entities Sync Methods
  async getProcesses(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`processos?${query}`);
  }

  async getClients(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`pessoas?${query}`);
  }

  async getEvents(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`compromissos?${query}`);
  }

  async getDocuments(processId: string) {
    return this.request(`processos/${processId}/documentos`);
  }
}
