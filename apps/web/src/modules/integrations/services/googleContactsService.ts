import { supabase } from "@/integrations/supabase/client";

export const googleContactsService = {
  async listContacts(companyId: string) {
    const { data, error } = await supabase.from('google_contacts' as any).select('*').eq('company_id', companyId);
    if (error) throw error;
    return data;
  },
  async getSyncSettings(companyId: string) {
    const { data, error } = await supabase.from('integration_settings' as any).select('*').eq('company_id', companyId).eq('provider', 'google_contacts').single();
    if (error && error.code !== 'PGRST116') throw error;
    return data || {};
  },
  async updateSyncSettings(companyId: string, settings: any) {
    const { data, error } = await supabase.from('integration_settings' as any).upsert({ company_id: companyId, provider: 'google_contacts', ...settings }).select().single();
    if (error) throw error;
    return data;
  },
  async listDuplicates(_companyId: string): Promise<Array<Record<string, unknown>>> {
    // Detecção de duplicatas depende da integração Google Contacts (em configuração).
    // Enquanto não estiver ativa, retornamos lista vazia — a UI exibe estado vazio adequado.
    return [];
  },
  async triggerSync(_companyId: string) {
    throw new Error("Integração Google Contacts em configuração. Disponível em breve.");
  }
};