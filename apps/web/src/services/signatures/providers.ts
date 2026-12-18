import { supabase } from "@/integrations/supabase/client";
import { SignatureProvider, SignatureResponse } from "./types";

// Real implementation for Production - Calling Edge Functions
export class ZapSignProvider implements SignatureProvider {
  name: 'zapsign' = 'zapsign';

  async createSignature(payload: any): Promise<SignatureResponse> {
    const { data, error } = await supabase.functions.invoke('zapsign-integration', {
      body: { action: 'create', ...payload }
    });
    if (error) throw error;
    return {
      id: data.external_id || crypto.randomUUID(),
      external_id: data.external_id,
      status: data.status || 'pending',
      url: data.preview_url,
      preview_url: data.preview_url
    };
  }

  async getSignatureStatus(external_id: string): Promise<SignatureResponse> {
    const { data, error } = await supabase.functions.invoke('zapsign-integration', {
      body: { action: 'status', external_id }
    });
    if (error) throw error;
    return {
      id: external_id,
      external_id,
      status: data.status,
      url: data.url
    };
  }
}

export class ClickSignProvider implements SignatureProvider {
  name: 'clicksign' = 'clicksign';

  async createSignature(_payload: any): Promise<SignatureResponse> {
    throw new Error("Integração ClickSign em configuração. Disponível em breve.");
  }

  async getSignatureStatus(_external_id: string): Promise<SignatureResponse> {
    throw new Error("Integração ClickSign em configuração. Disponível em breve.");
  }
}
