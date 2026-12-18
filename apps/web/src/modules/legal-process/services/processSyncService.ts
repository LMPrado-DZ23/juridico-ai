import { supabase } from "@/integrations/supabase/client";
import { ProcessUpdate, ProcessSyncLog, ProcessSource } from "../types/sync";

export const processSyncService = {
  async getSources(companyId: string) {
    const { data, error } = await supabase
      .from('process_sources')
      .select('*')
      .eq('company_id', companyId);
    if (error) throw error;
    return data as ProcessSource[];
  },

  async getRecentUpdates(processId: string) {
    const { data, error } = await supabase
      .from('process_updates')
      .select('*')
      .eq('process_id', processId)
      .order('update_date', { ascending: false });
    if (error) throw error;
    return data as ProcessUpdate[];
  },

  async startSync(params: {
    company_id: string;
    process_id?: string;
    source_id?: string;
  }) {
    const { data, error } = await supabase
      .from('process_sync_logs')
      .insert({
        company_id: params.company_id,
        process_id: params.process_id,
        source_id: params.source_id,
        status: 'running',
        started_at: new Date().toISOString()
      })
      .select()
      .single();
    if (error) throw error;
    return data as ProcessSyncLog;
  },

  async markUpdateAsProcessed(updateId: string, userId: string) {
    const { data, error } = await supabase
      .from('process_updates')
      .update({
        is_processed: true,
        processed_at: new Date().toISOString(),
        processed_by: userId
      })
      .eq('id', updateId)
      .select()
      .single();
    if (error) throw error;
    return data as ProcessUpdate;
  }
};
