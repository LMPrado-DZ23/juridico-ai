import { supabase } from "@/integrations/supabase/client";

export const gmailService = {
  async listEmails(companyId: string) {
    const { data, error } = await supabase.from('gmail_messages' as any).select('*').eq('company_id', companyId);
    if (error) throw error;
    return data;
  },
  async getSyncSettings(companyId: string) {
    const { data, error } = await supabase.from('integration_settings' as any).select('*').eq('company_id', companyId).eq('provider', 'gmail').single();
    if (error && error.code !== 'PGRST116') throw error;
    return data || {};
  },
  async updateSyncSettings(companyId: string, settings: any) {
    const { data, error } = await supabase.from('integration_settings' as any).upsert({ company_id: companyId, provider: 'gmail', ...settings }).select().single();
    if (error) throw error;
    return data;
  },
  async triggerSync(_companyId: string) {
    throw new Error("Integração Gmail em configuração. Disponível em breve.");
  },
  async listMessages(companyId: string) {
    return this.listEmails(companyId);
  }
};