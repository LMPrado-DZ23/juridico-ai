import { supabase } from "@/integrations/supabase/client";

export const googleCalendarService = {
  async listEvents(companyId: string) {
    const { data, error } = await supabase.from('google_calendar_events' as any).select('*').eq('company_id', companyId);
    if (error) throw error;
    return data;
  },
  async getSyncSettings(companyId: string) {
    const { data, error } = await supabase.from('integration_settings' as any).select('*').eq('company_id', companyId).eq('provider', 'google_calendar').single();
    if (error && error.code !== 'PGRST116') throw error;
    return data || {};
  },
  async updateSyncSettings(companyId: string, settings: any) {
    const { data, error } = await supabase.from('integration_settings' as any).upsert({ company_id: companyId, provider: 'google_calendar', ...settings }).select().single();
    if (error) throw error;
    return data;
  },
  async triggerSync(_companyId: string) {
    throw new Error("Integração Google Calendar em configuração. Disponível em breve.");
  }
};