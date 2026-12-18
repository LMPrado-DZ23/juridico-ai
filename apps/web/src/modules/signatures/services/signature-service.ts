import { supabase } from "@/integrations/supabase/client";

export const signatureService = {
  async listSignatures(filters?: any) {
    let query = supabase
      .from('contract_signatures')
      .select('*, contract:contracts(id, title)')
      .is('deleted_at', null);

    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.provider) query = query.eq('provider', filters.provider);
    if (filters?.search) {
      query = query.or(`signer_name.ilike.%${filters.search}%,signer_email.ilike.%${filters.search}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getSignature(id: string) {
    const { data, error } = await supabase
      .from('contract_signatures')
      .select('*, contract:contracts(id, title)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async getSignatureHistory(id: string) {
     const { data, error } = await supabase
      .from('signature_events')
      .select('*')
      .eq('signature_id', id)
      .order('created_at', { ascending: false });
    if (error && error.code !== 'PGRST116') throw error;
    return data || [];
  },

  async requestSignature(data: any) {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) throw new Error('Usuário não autenticado');

    const { data: profile } = await supabase.from('users').select('company_id').eq('id', userId).single();
    if (!profile?.company_id) throw new Error('Empresa do usuário não encontrada');

    const { data: created, error } = await supabase
      .from('contract_signatures')
      .insert({
        company_id: profile.company_id,
        contract_id: data.contract_id,
        provider: data.provider || 'zapsign',
        signer_email: data.signer_email,
        signer_name: data.signer_name,
        status: 'pending',
        expires_at: data.expires_at || null,
        metadata: { requested_by: userId }
      })
      .select()
      .single();
    if (error) throw error;
    return created;
  },

  async updateStatus(id: string) {
    const { data: signature, error: readError } = await supabase
      .from('contract_signatures')
      .select('external_id, provider, status')
      .eq('id', id)
      .single();
    if (readError) throw readError;
    if (!signature?.external_id || signature.provider === 'manual') return signature;

    const { error } = await supabase.functions.invoke('zapsign-integration', {
      body: { action: 'status', external_id: signature.external_id }
    });
    if (error) throw error;
  },

  async cancelSignature(id: string) {
    const { error } = await supabase
      .from('contract_signatures')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  }
};