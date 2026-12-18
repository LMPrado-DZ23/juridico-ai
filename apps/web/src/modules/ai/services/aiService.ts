import { supabase } from "@/integrations/supabase/client";
import { AIConversation, AIMessage, AIFolder, AIContext, AIMemory } from "../types";

export const aiService = {
  // Folders
  async getFolders(userId: string) {
    const { data, error } = await supabase
      .from('ai_folders')
      .select('*')
      .eq('user_id', userId)
      .order('name');
    if (error) throw error;
    return data as AIFolder[];
  },

  async createFolder(folder: { company_id: string; user_id: string; name: string; color?: string }) {
    const { data, error } = await supabase
      .from('ai_folders')
      .insert(folder)
      .select()
      .single();
    if (error) throw error;
    return data as AIFolder;
  },

  // Conversations
  async getConversations(userId: string) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data as AIConversation[];
  },

  async createConversation(conv: { 
    company_id: string; 
    user_id: string; 
    title: string; 
    model_provider?: string; 
    model_name?: string; 
    folder_id?: string;
    system_prompt?: string;
  }) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .insert(conv)
      .select()
      .single();
    if (error) throw error;
    return data as AIConversation;
  },

  async updateConversation(id: string, updates: Partial<AIConversation>) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as AIConversation;
  },

  // Messages
  async getMessages(conversationId: string) {
    const { data, error } = await supabase
      .from('ai_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data as AIMessage[];
  },

  async saveMessage(message: { 
    conversation_id: string; 
    company_id: string;
    role: string; 
    content: string; 
    tokens_count?: number; 
    confidence_score?: number;
    latency_ms?: number;
    feedback_status?: string;
    feedback_comment?: string;
    metadata?: any 
  }) {
    const { data, error } = await supabase
      .from('ai_messages')
      .insert(message)
      .select()
      .single();
    if (error) throw error;
    
    // Update conversation timestamp
    await supabase
      .from('ai_conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', message.conversation_id);
    
    return data as AIMessage;
  },
  
  async updateMessageFeedback(messageId: string, feedback: { status: string; comment?: string }) {
    const { data, error } = await supabase
      .from('ai_messages')
      .update({
        feedback_status: feedback.status,
        feedback_comment: feedback.comment
      })
      .eq('id', messageId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Context Management
  async addContext(context: {
    conversation_id: string;
    entity_type: string;
    entity_id: string;
    content_snapshot?: any;
  }) {
    const { data, error } = await supabase
      .from('ai_context')
      .insert(context)
      .select()
      .single();
    if (error) throw error;
    return data as AIContext;
  },

  async getContext(conversationId: string) {
    const { data, error } = await supabase
      .from('ai_context')
      .select('*')
      .eq('conversation_id', conversationId);
    if (error) throw error;
    return data as AIContext[];
  },

  // Memory Layer
  async saveMemory(memory: {
    company_id: string;
    user_id: string;
    content: string;
    category: AIMemory['category'];
    scope: AIMemory['scope'];
    client_id?: string;
    process_id?: string;
    contract_id?: string;
    document_id?: string;
    relevance_score?: number;
    expires_at?: string;
    metadata?: any;
  }) {
    const { data, error } = await supabase
      .from('ai_memories')
      .insert(memory)
      .select()
      .single();
    if (error) throw error;
    return data as AIMemory;
  },

  async getContextualMemories(params: {
    company_id: string;
    user_id: string;
    client_id?: string;
    process_id?: string;
    limit?: number;
  }) {
    // Fallback for RPC not being available yet in schema or returning empty
    try {
      const { data, error } = await supabase.rpc('get_contextual_memories', {
        p_company_id: params.company_id,
        p_user_id: params.user_id,
        p_client_id: params.client_id || undefined,
        p_process_id: params.process_id || undefined,
        p_limit: params.limit || 10
      });
      
      if (!error) return data as AIMemory[];
    } catch (e) {
      console.warn("RPC get_contextual_memories failed, falling back to table query", e);
    }

    // Direct table query fallback
    let query = supabase
      .from('ai_memories')
      .select('*')
      .eq('company_id', params.company_id)
      .is('expires_at', null);
      
    if (params.client_id) query = query.eq('client_id', params.client_id);
    if (params.process_id) query = query.eq('process_id', params.process_id);

    const { data, error } = await query.order('relevance_score', { ascending: false }).limit(params.limit || 10);
    if (error) throw error;
    return data as AIMemory[];
  },

  async updateMemoryRelevance(id: string, score: number) {
    const { error } = await supabase
      .from('ai_memories')
      .update({ 
        relevance_score: score,
        last_accessed_at: new Date().toISOString()
      })
      .eq('id', id);
    if (error) console.error("Error updating memory relevance:", error);
  }
};
