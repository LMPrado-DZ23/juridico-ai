import { Database } from "@/integrations/supabase/types";

export type AIConversation = Database['public']['Tables']['ai_conversations']['Row'];
export type AIMessage = Database['public']['Tables']['ai_messages']['Row'];
export type AIFolder = Database['public']['Tables']['ai_folders']['Row'];
export type AIContext = Database['public']['Tables']['ai_context']['Row'];
export type AIMemory = Database['public']['Tables']['ai_memories']['Row'];
