export type AIProvider = "openai" | "anthropic" | "local";
export type AIRole = "system" | "user" | "assistant" | "tool";

export interface AIFolder {
  id: string;
  company_id: string;
  user_id: string;
  name: string;
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface AIConversation {
  id: string;
  company_id: string;
  user_id: string;
  folder_id?: string;
  title: string;
  is_pinned: boolean;
  is_favorite: boolean;
  model_provider: AIProvider;
  model_name: string;
  system_prompt?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface AIMessage {
  id: string;
  conversation_id: string;
  role: AIRole;
  content: string;
  tokens_count?: number;
  confidence_score?: number;
  latency_ms?: number;
  feedback_status?: "useful" | "partial" | "incorrect";
  feedback_comment?: string;
  is_audited?: boolean;
  metadata?: {
    sources?: Array<{
      type: "client" | "process" | "contract" | "document" | "finance";
      id: string;
      title: string;
    }>;
    tool_calls?: unknown[];
    tool_results?: unknown[];
    [key: string]: unknown;
  };
  created_at: string;
}

export interface AIContext {
  id: string;
  conversation_id: string;
  entity_type: "client" | "process" | "contract" | "finance" | "document";
  entity_id: string;
  content_snapshot?: unknown;
  created_at: string;
}

export interface AIMemory {
  id: string;
  company_id: string;
  user_id: string;
  client_id?: string;
  process_id?: string;
  contract_id?: string;
  document_id?: string;
  content: string;
  category: "temporary" | "permanent" | "business_rule" | "preference" | "fact";
  scope: "global" | "company" | "user" | "client" | "process" | "contract" | "document";
  relevance_score: number;
  last_accessed_at: string;
  access_count: number;
  metadata?: Record<string, unknown>;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}
