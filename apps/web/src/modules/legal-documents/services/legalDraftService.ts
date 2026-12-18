import { supabase } from "@/integrations/supabase/client";
import { LegalDraft, LegalDraftTemplate } from "../types";

export const legalDraftService = {
  async getTemplates(companyId: string) {
    const { data, error } = await supabase
      .from('legal_draft_templates')
      .select('*')
      .eq('company_id', companyId)
      .order('category', { ascending: true });
    if (error) throw error;
    return data as LegalDraftTemplate[];
  },

  async getDrafts(companyId: string) {
    const { data, error } = await supabase
      .from('legal_drafts')
      .select('*, client:clients(name), process:processes(process_number, title)')
      .eq('company_id', companyId)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data as any[];
  },

  async createDraft(draft: {
    company_id: string;
    user_id: string;
    client_id?: string;
    process_id?: string;
    template_id?: string;
    title: string;
    content: string;
    category: string;
  }) {
    const { data, error } = await supabase
      .from('legal_drafts')
      .insert(draft)
      .select()
      .single();
    if (error) throw error;
    return data as LegalDraft;
  },

  async updateDraft(id: string, updates: { title?: string; content?: string; category?: string; status?: string; version?: number }) {
    const { data, error } = await supabase
      .from('legal_drafts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    
    // Save version
    await supabase.from('legal_draft_versions').insert({
      draft_id: id,
      content: updates.content || data.content,
      version: data.version || 1
    });

    return data as LegalDraft;
  }
};
