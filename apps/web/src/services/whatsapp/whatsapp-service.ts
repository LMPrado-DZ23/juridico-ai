import { supabase } from "@/integrations/supabase/client";
import { getLogger } from "@/services/logger";

const logger = getLogger("WhatsAppService");

export const whatsappService = {
  async listInstances() {
    const { data, error } = await supabase
      .from('whatsapp_instances')
      .select('*')
      .order('name');
    if (error) throw error;
    return data;
  },

  async listMessages(filters: { client_id?: string; process_id?: string; contract_id?: string } = {}) {
    let query = supabase.from('whatsapp_messages').select('*, client:clients(name)');
    if (filters.client_id) query = query.eq('client_id', filters.client_id);
    if (filters.process_id) query = query.eq('process_id', filters.process_id);
    if (filters.contract_id) query = query.eq('contract_id', filters.contract_id);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async listTemplates() {
    const { data, error } = await supabase
      .from('whatsapp_templates')
      .select('*')
      .order('name');
    if (error) throw error;
    return data;
  },

  async sendMessage({
    instanceId,
    toNumber,
  }: {
    instanceId: string;
    toNumber: string;
    content: string;
    type?: string;
    metadata?: any;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (!profile) throw new Error("Company not found");

    logger.info(`Iniciando envio de WhatsApp`, { toNumber, instanceId });

    // Integração WhatsApp em fase final de configuração — Edge Function ainda não publicada.
    throw new Error("Integração WhatsApp em configuração. Envio temporariamente indisponível.");
  }
};
