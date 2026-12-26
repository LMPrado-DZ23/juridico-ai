export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      ai_agents: {
        Row: {
          capabilities: Json | null;
          code_name: string;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          system_prompt: string | null;
        };
        Insert: {
          capabilities?: Json | null;
          code_name: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          system_prompt?: string | null;
        };
        Update: {
          capabilities?: Json | null;
          code_name?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          system_prompt?: string | null;
        };
        Relationships: [];
      };
      ai_analyses: {
        Row: {
          agent_id: string;
          analysis_type: string;
          client_id: string | null;
          company_id: string;
          content: string;
          contract_id: string | null;
          created_at: string;
          id: string;
          metadata: Json | null;
          process_id: string | null;
          status: string;
          title: string;
          trust_score: number | null;
          updated_at: string;
        };
        Insert: {
          agent_id: string;
          analysis_type: string;
          client_id?: string | null;
          company_id: string;
          content: string;
          contract_id?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          status?: string;
          title: string;
          trust_score?: number | null;
          updated_at?: string;
        };
        Update: {
          agent_id?: string;
          analysis_type?: string;
          client_id?: string | null;
          company_id?: string;
          content?: string;
          contract_id?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          status?: string;
          title?: string;
          trust_score?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_analyses_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "ai_agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_analyses_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_analyses_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_analyses_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_analyses_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_context: {
        Row: {
          content_snapshot: Json | null;
          conversation_id: string;
          created_at: string | null;
          entity_id: string;
          entity_type: string;
          id: string;
        };
        Insert: {
          content_snapshot?: Json | null;
          conversation_id: string;
          created_at?: string | null;
          entity_id: string;
          entity_type: string;
          id?: string;
        };
        Update: {
          content_snapshot?: Json | null;
          conversation_id?: string;
          created_at?: string | null;
          entity_id?: string;
          entity_type?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_context_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "ai_conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_context_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "sofia_audit_logs";
            referencedColumns: ["conversation_id"];
          },
        ];
      };
      ai_conversations: {
        Row: {
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          folder_id: string | null;
          id: string;
          is_favorite: boolean | null;
          is_pinned: boolean | null;
          metadata: Json | null;
          model_name: string;
          model_provider: string;
          system_prompt: string | null;
          title: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          folder_id?: string | null;
          id?: string;
          is_favorite?: boolean | null;
          is_pinned?: boolean | null;
          metadata?: Json | null;
          model_name?: string;
          model_provider?: string;
          system_prompt?: string | null;
          title?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          folder_id?: string | null;
          id?: string;
          is_favorite?: boolean | null;
          is_pinned?: boolean | null;
          metadata?: Json | null;
          model_name?: string;
          model_provider?: string;
          system_prompt?: string | null;
          title?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_conversations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_conversations_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "ai_folders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_conversations_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_folders: {
        Row: {
          color: string | null;
          company_id: string;
          created_at: string | null;
          id: string;
          name: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          color?: string | null;
          company_id: string;
          created_at?: string | null;
          id?: string;
          name: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          color?: string | null;
          company_id?: string;
          created_at?: string | null;
          id?: string;
          name?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_folders_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_memories: {
        Row: {
          access_count: number | null;
          category: string;
          client_id: string | null;
          company_id: string;
          content: string;
          contract_id: string | null;
          created_at: string | null;
          document_id: string | null;
          expires_at: string | null;
          id: string;
          last_accessed_at: string | null;
          metadata: Json | null;
          process_id: string | null;
          relevance_score: number | null;
          scope: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          access_count?: number | null;
          category: string;
          client_id?: string | null;
          company_id: string;
          content: string;
          contract_id?: string | null;
          created_at?: string | null;
          document_id?: string | null;
          expires_at?: string | null;
          id?: string;
          last_accessed_at?: string | null;
          metadata?: Json | null;
          process_id?: string | null;
          relevance_score?: number | null;
          scope: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          access_count?: number | null;
          category?: string;
          client_id?: string | null;
          company_id?: string;
          content?: string;
          contract_id?: string | null;
          created_at?: string | null;
          document_id?: string | null;
          expires_at?: string | null;
          id?: string;
          last_accessed_at?: string | null;
          metadata?: Json | null;
          process_id?: string | null;
          relevance_score?: number | null;
          scope?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_memories_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_memories_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_memories_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_memories_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_memories_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_memory: {
        Row: {
          category: string | null;
          company_id: string;
          content: string | null;
          created_at: string | null;
          embedding: string | null;
          id: string;
          key: string;
          session_id: string | null;
          updated_at: string | null;
          user_id: string | null;
          value: Json;
        };
        Insert: {
          category?: string | null;
          company_id: string;
          content?: string | null;
          created_at?: string | null;
          embedding?: string | null;
          id?: string;
          key: string;
          session_id?: string | null;
          updated_at?: string | null;
          user_id?: string | null;
          value: Json;
        };
        Update: {
          category?: string | null;
          company_id?: string;
          content?: string | null;
          created_at?: string | null;
          embedding?: string | null;
          id?: string;
          key?: string;
          session_id?: string | null;
          updated_at?: string | null;
          user_id?: string | null;
          value?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "ai_memory_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_messages: {
        Row: {
          company_id: string;
          confidence_score: number | null;
          content: string;
          conversation_id: string;
          created_at: string;
          feedback_comment: string | null;
          feedback_status: string | null;
          id: string;
          is_audited: boolean | null;
          latency_ms: number | null;
          metadata: Json | null;
          role: string;
          tokens_count: number | null;
        };
        Insert: {
          company_id: string;
          confidence_score?: number | null;
          content: string;
          conversation_id: string;
          created_at?: string;
          feedback_comment?: string | null;
          feedback_status?: string | null;
          id?: string;
          is_audited?: boolean | null;
          latency_ms?: number | null;
          metadata?: Json | null;
          role: string;
          tokens_count?: number | null;
        };
        Update: {
          company_id?: string;
          confidence_score?: number | null;
          content?: string;
          conversation_id?: string;
          created_at?: string;
          feedback_comment?: string | null;
          feedback_status?: string | null;
          id?: string;
          is_audited?: boolean | null;
          latency_ms?: number | null;
          metadata?: Json | null;
          role?: string;
          tokens_count?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_messages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "ai_conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "sofia_audit_logs";
            referencedColumns: ["conversation_id"];
          },
        ];
      };
      ai_sources: {
        Row: {
          analysis_id: string;
          content_excerpt: string | null;
          created_at: string;
          id: string;
          reference_url: string | null;
          relevance_score: number | null;
          source_type: string;
          title: string;
        };
        Insert: {
          analysis_id: string;
          content_excerpt?: string | null;
          created_at?: string;
          id?: string;
          reference_url?: string | null;
          relevance_score?: number | null;
          source_type: string;
          title: string;
        };
        Update: {
          analysis_id?: string;
          content_excerpt?: string | null;
          created_at?: string;
          id?: string;
          reference_url?: string | null;
          relevance_score?: number | null;
          source_type?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_sources_analysis_id_fkey";
            columns: ["analysis_id"];
            isOneToOne: false;
            referencedRelation: "ai_analyses";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_tool_calls: {
        Row: {
          arguments: Json | null;
          company_id: string | null;
          created_at: string | null;
          error_message: string | null;
          id: string;
          result: Json | null;
          status: string | null;
          tool_id: string | null;
          tool_name: string;
          user_id: string | null;
        };
        Insert: {
          arguments?: Json | null;
          company_id?: string | null;
          created_at?: string | null;
          error_message?: string | null;
          id?: string;
          result?: Json | null;
          status?: string | null;
          tool_id?: string | null;
          tool_name: string;
          user_id?: string | null;
        };
        Update: {
          arguments?: Json | null;
          company_id?: string | null;
          created_at?: string | null;
          error_message?: string | null;
          id?: string;
          result?: Json | null;
          status?: string | null;
          tool_id?: string | null;
          tool_name?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_tool_calls_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_tool_calls_tool_id_fkey";
            columns: ["tool_id"];
            isOneToOne: false;
            referencedRelation: "ai_tools";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_tools: {
        Row: {
          created_at: string | null;
          description: string;
          id: string;
          is_active: boolean | null;
          module: string;
          name: string;
          parameters: Json;
        };
        Insert: {
          created_at?: string | null;
          description: string;
          id?: string;
          is_active?: boolean | null;
          module: string;
          name: string;
          parameters: Json;
        };
        Update: {
          created_at?: string | null;
          description?: string;
          id?: string;
          is_active?: boolean | null;
          module?: string;
          name?: string;
          parameters?: Json;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          company_id: string;
          created_at: string;
          entity_id: string;
          entity_name: string;
          id: string;
          new_data: Json | null;
          old_data: Json | null;
          user_id: string | null;
        };
        Insert: {
          action: string;
          company_id: string;
          created_at?: string;
          entity_id: string;
          entity_name: string;
          id?: string;
          new_data?: Json | null;
          old_data?: Json | null;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          company_id?: string;
          created_at?: string;
          entity_id?: string;
          entity_name?: string;
          id?: string;
          new_data?: Json | null;
          old_data?: Json | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audit_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      auth_event_logs: {
        Row: {
          created_at: string | null;
          event_type: string;
          id: string;
          metadata: Json | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          event_type: string;
          id?: string;
          metadata?: Json | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          event_type?: string;
          id?: string;
          metadata?: Json | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      automation_actions: {
        Row: {
          action_config: Json | null;
          action_type: string;
          automation_id: string | null;
          created_at: string | null;
          id: string;
          sequence_order: number;
        };
        Insert: {
          action_config?: Json | null;
          action_type: string;
          automation_id?: string | null;
          created_at?: string | null;
          id?: string;
          sequence_order: number;
        };
        Update: {
          action_config?: Json | null;
          action_type?: string;
          automation_id?: string | null;
          created_at?: string | null;
          id?: string;
          sequence_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "automation_actions_automation_id_fkey";
            columns: ["automation_id"];
            isOneToOne: false;
            referencedRelation: "automations";
            referencedColumns: ["id"];
          },
        ];
      };
      automation_logs: {
        Row: {
          automation_id: string | null;
          details: Json | null;
          executed_at: string | null;
          id: string;
          status: string;
          trigger_event: string;
        };
        Insert: {
          automation_id?: string | null;
          details?: Json | null;
          executed_at?: string | null;
          id?: string;
          status: string;
          trigger_event: string;
        };
        Update: {
          automation_id?: string | null;
          details?: Json | null;
          executed_at?: string | null;
          id?: string;
          status?: string;
          trigger_event?: string;
        };
        Relationships: [
          {
            foreignKeyName: "automation_logs_automation_id_fkey";
            columns: ["automation_id"];
            isOneToOne: false;
            referencedRelation: "automations";
            referencedColumns: ["id"];
          },
        ];
      };
      automations: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          office_id: string | null;
          trigger_config: Json | null;
          trigger_type: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          office_id?: string | null;
          trigger_config?: Json | null;
          trigger_type: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          office_id?: string | null;
          trigger_config?: Json | null;
          trigger_type?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      beta_invites: {
        Row: {
          company_id: string;
          created_at: string | null;
          email: string;
          expires_at: string | null;
          id: string;
          invited_by: string | null;
          role_id: string | null;
          status: string | null;
          token: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          email: string;
          expires_at?: string | null;
          id?: string;
          invited_by?: string | null;
          role_id?: string | null;
          status?: string | null;
          token: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          email?: string;
          expires_at?: string | null;
          id?: string;
          invited_by?: string | null;
          role_id?: string | null;
          status?: string | null;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "beta_invites_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "beta_invites_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      calendar_events: {
        Row: {
          assigned_to: string | null;
          client_id: string | null;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          end_time: string;
          id: string;
          location: string | null;
          process_id: string | null;
          reminder_types: string[] | null;
          start_time: string;
          status: string | null;
          title: string;
          type: string;
          updated_at: string;
          whatsapp_reminder_sent: boolean | null;
        };
        Insert: {
          assigned_to?: string | null;
          client_id?: string | null;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          end_time: string;
          id?: string;
          location?: string | null;
          process_id?: string | null;
          reminder_types?: string[] | null;
          start_time: string;
          status?: string | null;
          title: string;
          type?: string;
          updated_at?: string;
          whatsapp_reminder_sent?: boolean | null;
        };
        Update: {
          assigned_to?: string | null;
          client_id?: string | null;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          end_time?: string;
          id?: string;
          location?: string | null;
          process_id?: string | null;
          reminder_types?: string[] | null;
          start_time?: string;
          status?: string | null;
          title?: string;
          type?: string;
          updated_at?: string;
          whatsapp_reminder_sent?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "calendar_events_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_events_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_events_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_events_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_messages: {
        Row: {
          attachment_name: string | null;
          attachment_size: number | null;
          attachment_url: string | null;
          content: string | null;
          created_at: string;
          id: string;
          message_type: string;
          metadata: Json | null;
          room_id: string;
          user_id: string;
        };
        Insert: {
          attachment_name?: string | null;
          attachment_size?: number | null;
          attachment_url?: string | null;
          content?: string | null;
          created_at?: string;
          id?: string;
          message_type?: string;
          metadata?: Json | null;
          room_id: string;
          user_id: string;
        };
        Update: {
          attachment_name?: string | null;
          attachment_size?: number | null;
          attachment_url?: string | null;
          content?: string | null;
          created_at?: string;
          id?: string;
          message_type?: string;
          metadata?: Json | null;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_messages_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "chat_rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_participants: {
        Row: {
          id: string;
          joined_at: string;
          last_read_at: string | null;
          room_id: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          joined_at?: string;
          last_read_at?: string | null;
          room_id: string;
          user_id: string;
        };
        Update: {
          id?: string;
          joined_at?: string;
          last_read_at?: string | null;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_participants_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "chat_rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_participants_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_rooms: {
        Row: {
          client_id: string | null;
          company_id: string;
          contract_id: string | null;
          created_at: string;
          deleted_at: string | null;
          document_id: string | null;
          id: string;
          metadata: Json | null;
          process_id: string | null;
          title: string | null;
          type: string;
          updated_at: string;
        };
        Insert: {
          client_id?: string | null;
          company_id: string;
          contract_id?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          document_id?: string | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          title?: string | null;
          type: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string | null;
          company_id?: string;
          contract_id?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          document_id?: string | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          title?: string | null;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_rooms_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_rooms_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_rooms_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_rooms_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_rooms_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_items: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          checklist_id: string | null;
          completed_at: string | null;
          completed_by: string | null;
          created_at: string | null;
          description: string | null;
          id: string;
          is_approved: boolean | null;
          is_mandatory: boolean | null;
          requires_approval: boolean | null;
          responsible_id: string | null;
          sequence_order: number;
          status: string | null;
          title: string;
        };
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          checklist_id?: string | null;
          completed_at?: string | null;
          completed_by?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_approved?: boolean | null;
          is_mandatory?: boolean | null;
          requires_approval?: boolean | null;
          responsible_id?: string | null;
          sequence_order: number;
          status?: string | null;
          title: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          checklist_id?: string | null;
          completed_at?: string | null;
          completed_by?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_approved?: boolean | null;
          is_mandatory?: boolean | null;
          requires_approval?: boolean | null;
          responsible_id?: string | null;
          sequence_order?: number;
          status?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_items_checklist_id_fkey";
            columns: ["checklist_id"];
            isOneToOne: false;
            referencedRelation: "checklists";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_items_template: {
        Row: {
          created_at: string | null;
          default_role: string | null;
          description: string | null;
          id: string;
          is_mandatory: boolean | null;
          sequence_order: number;
          template_id: string | null;
          title: string;
        };
        Insert: {
          created_at?: string | null;
          default_role?: string | null;
          description?: string | null;
          id?: string;
          is_mandatory?: boolean | null;
          sequence_order: number;
          template_id?: string | null;
          title: string;
        };
        Update: {
          created_at?: string | null;
          default_role?: string | null;
          description?: string | null;
          id?: string;
          is_mandatory?: boolean | null;
          sequence_order?: number;
          template_id?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_items_template_template_id_fkey";
            columns: ["template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_templates: {
        Row: {
          category: string;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          office_id: string | null;
        };
        Insert: {
          category: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          office_id?: string | null;
        };
        Update: {
          category?: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          office_id?: string | null;
        };
        Relationships: [];
      };
      checklists: {
        Row: {
          contract_id: string | null;
          created_at: string | null;
          id: string;
          office_id: string | null;
          process_id: string | null;
          status: string | null;
          template_id: string | null;
          title: string;
          updated_at: string | null;
          workflow_run_id: string | null;
        };
        Insert: {
          contract_id?: string | null;
          created_at?: string | null;
          id?: string;
          office_id?: string | null;
          process_id?: string | null;
          status?: string | null;
          template_id?: string | null;
          title: string;
          updated_at?: string | null;
          workflow_run_id?: string | null;
        };
        Update: {
          contract_id?: string | null;
          created_at?: string | null;
          id?: string;
          office_id?: string | null;
          process_id?: string | null;
          status?: string | null;
          template_id?: string | null;
          title?: string;
          updated_at?: string | null;
          workflow_run_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "checklists_template_id_fkey";
            columns: ["template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["id"];
          },
        ];
      };
      client_notifications: {
        Row: {
          client_id: string;
          company_id: string;
          created_at: string;
          id: string;
          is_read: boolean;
          link: string | null;
          message: string;
          title: string;
        };
        Insert: {
          client_id: string;
          company_id: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          link?: string | null;
          message: string;
          title: string;
        };
        Update: {
          client_id?: string;
          company_id?: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          link?: string | null;
          message?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_notifications_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_notifications_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      client_requests: {
        Row: {
          category: string;
          client_id: string;
          company_id: string;
          created_at: string;
          description: string | null;
          id: string;
          priority: string;
          status: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          category: string;
          client_id: string;
          company_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          priority?: string;
          status?: string;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          category?: string;
          client_id?: string;
          company_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          priority?: string;
          status?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_requests_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_requests_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      client_tags: {
        Row: {
          client_id: string;
          color: string | null;
          company_id: string;
          created_at: string;
          id: string;
          name: string;
        };
        Insert: {
          client_id: string;
          color?: string | null;
          company_id: string;
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          client_id?: string;
          color?: string | null;
          company_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_tags_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_tags_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      client_timeline: {
        Row: {
          client_id: string;
          company_id: string;
          created_at: string;
          description: string | null;
          id: string;
          metadata: Json | null;
          occurred_at: string;
          title: string;
          type: string;
          user_id: string | null;
        };
        Insert: {
          client_id: string;
          company_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          metadata?: Json | null;
          occurred_at?: string;
          title: string;
          type: string;
          user_id?: string | null;
        };
        Update: {
          client_id?: string;
          company_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          metadata?: Json | null;
          occurred_at?: string;
          title?: string;
          type?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_timeline_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_timeline_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_timeline_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      clients: {
        Row: {
          address: Json | null;
          category: string | null;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          email: string | null;
          id: string;
          legal_entity_id: string | null;
          name: string;
          phone: string | null;
          phone_celular: string | null;
          phone_whatsapp: string | null;
          source: string | null;
          status: string | null;
          tax_id: string | null;
          updated_at: string;
        };
        Insert: {
          address?: Json | null;
          category?: string | null;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          email?: string | null;
          id?: string;
          legal_entity_id?: string | null;
          name: string;
          phone?: string | null;
          phone_celular?: string | null;
          phone_whatsapp?: string | null;
          source?: string | null;
          status?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Update: {
          address?: Json | null;
          category?: string | null;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          email?: string | null;
          id?: string;
          legal_entity_id?: string | null;
          name?: string;
          phone?: string | null;
          phone_celular?: string | null;
          phone_whatsapp?: string | null;
          source?: string | null;
          status?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "clients_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_legal_entity_id_fkey";
            columns: ["legal_entity_id"];
            isOneToOne: false;
            referencedRelation: "legal_entities";
            referencedColumns: ["id"];
          },
        ];
      };
      companies: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          id: string;
          name: string;
          stripe_customer_id: string | null;
          tax_id: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          name: string;
          stripe_customer_id?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          name?: string;
          stripe_customer_id?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      contract_history: {
        Row: {
          company_id: string;
          content: string;
          contract_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          version: number;
        };
        Insert: {
          company_id: string;
          content: string;
          contract_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          version: number;
        };
        Update: {
          company_id?: string;
          content?: string;
          contract_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "contract_history_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contract_history_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contract_history_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      contract_signatures: {
        Row: {
          company_id: string;
          contract_id: string;
          created_at: string;
          deleted_at: string | null;
          expires_at: string | null;
          external_id: string | null;
          id: string;
          metadata: Json | null;
          provider: string;
          signed_at: string | null;
          signer_email: string;
          signer_name: string | null;
          signing_url: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          company_id: string;
          contract_id: string;
          created_at?: string;
          deleted_at?: string | null;
          expires_at?: string | null;
          external_id?: string | null;
          id?: string;
          metadata?: Json | null;
          provider: string;
          signed_at?: string | null;
          signer_email: string;
          signer_name?: string | null;
          signing_url?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          contract_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          expires_at?: string | null;
          external_id?: string | null;
          id?: string;
          metadata?: Json | null;
          provider?: string;
          signed_at?: string | null;
          signer_email?: string;
          signer_name?: string | null;
          signing_url?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contract_signatures_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contract_signatures_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
        ];
      };
      contract_templates: {
        Row: {
          category: string;
          company_id: string;
          content: string;
          created_at: string;
          deleted_at: string | null;
          id: string;
          name: string;
          updated_at: string;
        };
        Insert: {
          category: string;
          company_id: string;
          content: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          company_id?: string;
          content?: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contract_templates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      contracts: {
        Row: {
          client_id: string | null;
          company_id: string;
          content: string | null;
          created_at: string;
          deleted_at: string | null;
          expires_at: string | null;
          id: string;
          metadata: Json | null;
          process_id: string | null;
          signed_at: string | null;
          status: string;
          template_id: string | null;
          title: string;
          updated_at: string;
          version: number | null;
        };
        Insert: {
          client_id?: string | null;
          company_id: string;
          content?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          expires_at?: string | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          signed_at?: string | null;
          status?: string;
          template_id?: string | null;
          title: string;
          updated_at?: string;
          version?: number | null;
        };
        Update: {
          client_id?: string | null;
          company_id?: string;
          content?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          expires_at?: string | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          signed_at?: string | null;
          status?: string;
          template_id?: string | null;
          title?: string;
          updated_at?: string;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "contracts_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contracts_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contracts_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contracts_template_id_fkey";
            columns: ["template_id"];
            isOneToOne: false;
            referencedRelation: "contract_templates";
            referencedColumns: ["id"];
          },
        ];
      };
      core_audit_logs: {
        Row: {
          action: string;
          company_id: string;
          created_at: string | null;
          entity_id: string;
          entity_type: string;
          id: string;
          ip_address: string | null;
          new_data: Json | null;
          old_data: Json | null;
          user_agent: string | null;
          user_id: string | null;
        };
        Insert: {
          action: string;
          company_id: string;
          created_at?: string | null;
          entity_id: string;
          entity_type: string;
          id?: string;
          ip_address?: string | null;
          new_data?: Json | null;
          old_data?: Json | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          company_id?: string;
          created_at?: string | null;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          ip_address?: string | null;
          new_data?: Json | null;
          old_data?: Json | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_audit_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_clause_feedback: {
        Row: {
          clause_id: string | null;
          company_id: string;
          created_at: string | null;
          id: string;
          interview_id: string | null;
          user_comment: string | null;
          was_accepted: boolean;
        };
        Insert: {
          clause_id?: string | null;
          company_id: string;
          created_at?: string | null;
          id?: string;
          interview_id?: string | null;
          user_comment?: string | null;
          was_accepted: boolean;
        };
        Update: {
          clause_id?: string | null;
          company_id?: string;
          created_at?: string | null;
          id?: string;
          interview_id?: string | null;
          user_comment?: string | null;
          was_accepted?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "core_clause_feedback_clause_id_fkey";
            columns: ["clause_id"];
            isOneToOne: false;
            referencedRelation: "core_legal_library";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_clause_feedback_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_clause_feedback_interview_id_fkey";
            columns: ["interview_id"];
            isOneToOne: false;
            referencedRelation: "core_contract_interviews";
            referencedColumns: ["id"];
          },
        ];
      };
      core_clause_selection_rules: {
        Row: {
          blueprint_id: string;
          clause_category: string;
          company_id: string;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          priority: number | null;
          required_clause_id: string;
          risk_profile: string;
          updated_at: string | null;
        };
        Insert: {
          blueprint_id: string;
          clause_category: string;
          company_id: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          priority?: number | null;
          required_clause_id: string;
          risk_profile: string;
          updated_at?: string | null;
        };
        Update: {
          blueprint_id?: string;
          clause_category?: string;
          company_id?: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          priority?: number | null;
          required_clause_id?: string;
          risk_profile?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_clause_selection_rules_blueprint_id_fkey";
            columns: ["blueprint_id"];
            isOneToOne: false;
            referencedRelation: "core_contract_blueprints";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_clause_selection_rules_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_clause_selection_rules_required_clause_id_fkey";
            columns: ["required_clause_id"];
            isOneToOne: false;
            referencedRelation: "core_legal_library";
            referencedColumns: ["id"];
          },
        ];
      };
      core_company_usage: {
        Row: {
          ai_tokens_this_month: number | null;
          billing_cycle_start: string | null;
          company_id: string;
          docs_generated_this_month: number | null;
          id: string;
          plan_code: string;
          signatures_this_month: number | null;
          storage_bytes_used: number | null;
          updated_at: string | null;
        };
        Insert: {
          ai_tokens_this_month?: number | null;
          billing_cycle_start?: string | null;
          company_id: string;
          docs_generated_this_month?: number | null;
          id?: string;
          plan_code?: string;
          signatures_this_month?: number | null;
          storage_bytes_used?: number | null;
          updated_at?: string | null;
        };
        Update: {
          ai_tokens_this_month?: number | null;
          billing_cycle_start?: string | null;
          company_id?: string;
          docs_generated_this_month?: number | null;
          id?: string;
          plan_code?: string;
          signatures_this_month?: number | null;
          storage_bytes_used?: number | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_company_usage_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_contract_blueprint_versions: {
        Row: {
          blueprint_id: string;
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_published: boolean | null;
          schema_definition: Json;
          template_structure: Json;
          version: number;
        };
        Insert: {
          blueprint_id: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_published?: boolean | null;
          schema_definition: Json;
          template_structure: Json;
          version: number;
        };
        Update: {
          blueprint_id?: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_published?: boolean | null;
          schema_definition?: Json;
          template_structure?: Json;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "core_contract_blueprint_versions_blueprint_id_fkey";
            columns: ["blueprint_id"];
            isOneToOne: false;
            referencedRelation: "core_contract_blueprints";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_contract_blueprint_versions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      core_contract_blueprints: {
        Row: {
          category: string;
          company_id: string;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          metadata: Json | null;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          category: string;
          company_id: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          metadata?: Json | null;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          category?: string;
          company_id?: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          metadata?: Json | null;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_contract_blueprints_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_contract_interviews: {
        Row: {
          blueprint_id: string;
          blueprint_version_id: string;
          collected_data: Json | null;
          company_id: string;
          conversation_history: Json | null;
          created_at: string | null;
          id: string;
          status: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          blueprint_id: string;
          blueprint_version_id: string;
          collected_data?: Json | null;
          company_id: string;
          conversation_history?: Json | null;
          created_at?: string | null;
          id?: string;
          status?: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          blueprint_id?: string;
          blueprint_version_id?: string;
          collected_data?: Json | null;
          company_id?: string;
          conversation_history?: Json | null;
          created_at?: string | null;
          id?: string;
          status?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "core_contract_interviews_blueprint_id_fkey";
            columns: ["blueprint_id"];
            isOneToOne: false;
            referencedRelation: "core_contract_blueprints";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_contract_interviews_blueprint_version_id_fkey";
            columns: ["blueprint_version_id"];
            isOneToOne: false;
            referencedRelation: "core_contract_blueprint_versions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_contract_interviews_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_contract_interviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      core_documents_vault: {
        Row: {
          checksum_sha256: string | null;
          company_id: string;
          created_at: string | null;
          deleted_at: string | null;
          file_path: string;
          file_size: number | null;
          file_type: string | null;
          id: string;
          is_encrypted: boolean | null;
          metadata: Json | null;
          name: string;
          owner_id: string;
          parent_id: string | null;
          updated_at: string | null;
          version: number | null;
        };
        Insert: {
          checksum_sha256?: string | null;
          company_id: string;
          created_at?: string | null;
          deleted_at?: string | null;
          file_path: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          is_encrypted?: boolean | null;
          metadata?: Json | null;
          name: string;
          owner_id: string;
          parent_id?: string | null;
          updated_at?: string | null;
          version?: number | null;
        };
        Update: {
          checksum_sha256?: string | null;
          company_id?: string;
          created_at?: string | null;
          deleted_at?: string | null;
          file_path?: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          is_encrypted?: boolean | null;
          metadata?: Json | null;
          name?: string;
          owner_id?: string;
          parent_id?: string | null;
          updated_at?: string | null;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_documents_vault_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_documents_vault_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_documents_vault_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "core_documents_vault";
            referencedColumns: ["id"];
          },
        ];
      };
      core_legal_library: {
        Row: {
          approval_status: string | null;
          approver_id: string | null;
          author_id: string | null;
          category: string;
          company_id: string;
          content: string;
          created_at: string | null;
          id: string;
          is_standard: boolean | null;
          legal_base: string | null;
          metadata: Json | null;
          reviewer_id: string | null;
          revision_history: Json | null;
          risk_level: string;
          subcategory: string | null;
          tags: string[] | null;
          title: string;
          updated_at: string | null;
        };
        Insert: {
          approval_status?: string | null;
          approver_id?: string | null;
          author_id?: string | null;
          category: string;
          company_id: string;
          content: string;
          created_at?: string | null;
          id?: string;
          is_standard?: boolean | null;
          legal_base?: string | null;
          metadata?: Json | null;
          reviewer_id?: string | null;
          revision_history?: Json | null;
          risk_level?: string;
          subcategory?: string | null;
          tags?: string[] | null;
          title: string;
          updated_at?: string | null;
        };
        Update: {
          approval_status?: string | null;
          approver_id?: string | null;
          author_id?: string | null;
          category?: string;
          company_id?: string;
          content?: string;
          created_at?: string | null;
          id?: string;
          is_standard?: boolean | null;
          legal_base?: string | null;
          metadata?: Json | null;
          reviewer_id?: string | null;
          revision_history?: Json | null;
          risk_level?: string;
          subcategory?: string | null;
          tags?: string[] | null;
          title?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_legal_library_approver_id_fkey";
            columns: ["approver_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_legal_library_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_legal_library_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_legal_library_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      core_pdf_generated: {
        Row: {
          company_id: string;
          created_at: string | null;
          document_hash: string;
          evidence_certificate_path: string | null;
          generation_metadata: Json | null;
          id: string;
          protocol_number: string | null;
          template_id: string | null;
          user_id: string | null;
          vault_id: string | null;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          document_hash: string;
          evidence_certificate_path?: string | null;
          generation_metadata?: Json | null;
          id?: string;
          protocol_number?: string | null;
          template_id?: string | null;
          user_id?: string | null;
          vault_id?: string | null;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          document_hash?: string;
          evidence_certificate_path?: string | null;
          generation_metadata?: Json | null;
          id?: string;
          protocol_number?: string | null;
          template_id?: string | null;
          user_id?: string | null;
          vault_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_pdf_generated_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_pdf_generated_template_id_fkey";
            columns: ["template_id"];
            isOneToOne: false;
            referencedRelation: "core_pdf_templates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_pdf_generated_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_pdf_generated_vault_id_fkey";
            columns: ["vault_id"];
            isOneToOne: false;
            referencedRelation: "core_documents_vault";
            referencedColumns: ["id"];
          },
        ];
      };
      core_pdf_templates: {
        Row: {
          company_id: string;
          content_html: string;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          metadata: Json | null;
          name: string;
          updated_at: string | null;
          version: number | null;
        };
        Insert: {
          company_id: string;
          content_html: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          metadata?: Json | null;
          name: string;
          updated_at?: string | null;
          version?: number | null;
        };
        Update: {
          company_id?: string;
          content_html?: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          metadata?: Json | null;
          name?: string;
          updated_at?: string | null;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_pdf_templates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_signatures: {
        Row: {
          certificate_payload: Json | null;
          company_id: string;
          created_at: string | null;
          document_id: string | null;
          expires_at: string | null;
          id: string;
          ip_address: string | null;
          metadata: Json | null;
          signature_hash: string | null;
          signed_at: string | null;
          signed_hash: string | null;
          signer_cpf: string | null;
          signer_email: string;
          signer_name: string;
          signing_order: number | null;
          status: string;
          user_agent: string | null;
        };
        Insert: {
          certificate_payload?: Json | null;
          company_id: string;
          created_at?: string | null;
          document_id?: string | null;
          expires_at?: string | null;
          id?: string;
          ip_address?: string | null;
          metadata?: Json | null;
          signature_hash?: string | null;
          signed_at?: string | null;
          signed_hash?: string | null;
          signer_cpf?: string | null;
          signer_email: string;
          signer_name: string;
          signing_order?: number | null;
          status?: string;
          user_agent?: string | null;
        };
        Update: {
          certificate_payload?: Json | null;
          company_id?: string;
          created_at?: string | null;
          document_id?: string | null;
          expires_at?: string | null;
          id?: string;
          ip_address?: string | null;
          metadata?: Json | null;
          signature_hash?: string | null;
          signed_at?: string | null;
          signed_hash?: string | null;
          signer_cpf?: string | null;
          signer_email?: string;
          signer_name?: string;
          signing_order?: number | null;
          status?: string;
          user_agent?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_signatures_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_signatures_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "core_documents_vault";
            referencedColumns: ["id"];
          },
        ];
      };
      core_subscription_events: {
        Row: {
          company_id: string | null;
          created_at: string | null;
          event_type: string;
          external_event_id: string | null;
          id: string;
          payload: Json | null;
          user_id: string | null;
        };
        Insert: {
          company_id?: string | null;
          created_at?: string | null;
          event_type: string;
          external_event_id?: string | null;
          id?: string;
          payload?: Json | null;
          user_id?: string | null;
        };
        Update: {
          company_id?: string | null;
          created_at?: string | null;
          event_type?: string;
          external_event_id?: string | null;
          id?: string;
          payload?: Json | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_subscription_events_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_subscription_plans: {
        Row: {
          code: string;
          config: Json;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          price_monthly: number;
          price_yearly: number;
          stripe_price_id: string | null;
        };
        Insert: {
          code: string;
          config: Json;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          price_monthly: number;
          price_yearly: number;
          stripe_price_id?: string | null;
        };
        Update: {
          code?: string;
          config?: Json;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          price_monthly?: number;
          price_yearly?: number;
          stripe_price_id?: string | null;
        };
        Relationships: [];
      };
      core_subscriptions: {
        Row: {
          billing_cycle: string;
          cancel_at_period_end: boolean | null;
          company_id: string;
          created_at: string | null;
          current_period_end: string;
          current_period_start: string;
          external_customer_id: string | null;
          external_subscription_id: string | null;
          id: string;
          plan_id: string;
          status: string;
          updated_at: string | null;
        };
        Insert: {
          billing_cycle: string;
          cancel_at_period_end?: boolean | null;
          company_id: string;
          created_at?: string | null;
          current_period_end: string;
          current_period_start?: string;
          external_customer_id?: string | null;
          external_subscription_id?: string | null;
          id?: string;
          plan_id: string;
          status: string;
          updated_at?: string | null;
        };
        Update: {
          billing_cycle?: string;
          cancel_at_period_end?: boolean | null;
          company_id?: string;
          created_at?: string | null;
          current_period_end?: string;
          current_period_start?: string;
          external_customer_id?: string | null;
          external_subscription_id?: string | null;
          id?: string;
          plan_id?: string;
          status?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_subscriptions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_subscriptions_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "core_subscription_plans";
            referencedColumns: ["id"];
          },
        ];
      };
      core_workflow_runs: {
        Row: {
          company_id: string;
          created_at: string | null;
          current_step_id: string | null;
          entity_id: string;
          entity_type: string;
          id: string;
          metadata: Json | null;
          status: string;
          updated_at: string | null;
          workflow_id: string | null;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          current_step_id?: string | null;
          entity_id: string;
          entity_type: string;
          id?: string;
          metadata?: Json | null;
          status?: string;
          updated_at?: string | null;
          workflow_id?: string | null;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          current_step_id?: string | null;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          metadata?: Json | null;
          status?: string;
          updated_at?: string | null;
          workflow_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_workflow_runs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_workflow_runs_current_step_id_fkey";
            columns: ["current_step_id"];
            isOneToOne: false;
            referencedRelation: "core_workflow_steps";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "core_workflow_runs_workflow_id_fkey";
            columns: ["workflow_id"];
            isOneToOne: false;
            referencedRelation: "core_workflows";
            referencedColumns: ["id"];
          },
        ];
      };
      core_workflow_steps: {
        Row: {
          config: Json | null;
          created_at: string | null;
          id: string;
          name: string;
          order_index: number;
          workflow_id: string | null;
        };
        Insert: {
          config?: Json | null;
          created_at?: string | null;
          id?: string;
          name: string;
          order_index: number;
          workflow_id?: string | null;
        };
        Update: {
          config?: Json | null;
          created_at?: string | null;
          id?: string;
          name?: string;
          order_index?: number;
          workflow_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_workflow_steps_workflow_id_fkey";
            columns: ["workflow_id"];
            isOneToOne: false;
            referencedRelation: "core_workflows";
            referencedColumns: ["id"];
          },
        ];
      };
      core_workflows: {
        Row: {
          company_id: string;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          metadata: Json | null;
          name: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          metadata?: Json | null;
          name: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          metadata?: Json | null;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "core_workflows_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      data_room_access_logs: {
        Row: {
          accessed_at: string | null;
          action: string;
          file_id: string | null;
          id: string;
          ip_address: string | null;
          share_id: string | null;
          user_agent: string | null;
          user_id: string | null;
        };
        Insert: {
          accessed_at?: string | null;
          action: string;
          file_id?: string | null;
          id?: string;
          ip_address?: string | null;
          share_id?: string | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Update: {
          accessed_at?: string | null;
          action?: string;
          file_id?: string | null;
          id?: string;
          ip_address?: string | null;
          share_id?: string | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "data_room_access_logs_file_id_fkey";
            columns: ["file_id"];
            isOneToOne: false;
            referencedRelation: "data_room_files";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "data_room_access_logs_share_id_fkey";
            columns: ["share_id"];
            isOneToOne: false;
            referencedRelation: "data_room_shares";
            referencedColumns: ["id"];
          },
        ];
      };
      data_room_files: {
        Row: {
          content_type: string | null;
          created_at: string | null;
          file_path: string;
          file_size: number | null;
          folder_id: string | null;
          id: string;
          is_protected: boolean | null;
          name: string;
          uploaded_by: string | null;
        };
        Insert: {
          content_type?: string | null;
          created_at?: string | null;
          file_path: string;
          file_size?: number | null;
          folder_id?: string | null;
          id?: string;
          is_protected?: boolean | null;
          name: string;
          uploaded_by?: string | null;
        };
        Update: {
          content_type?: string | null;
          created_at?: string | null;
          file_path?: string;
          file_size?: number | null;
          folder_id?: string | null;
          id?: string;
          is_protected?: boolean | null;
          name?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "data_room_files_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "data_room_folders";
            referencedColumns: ["id"];
          },
        ];
      };
      data_room_folders: {
        Row: {
          created_at: string | null;
          data_room_id: string | null;
          id: string;
          name: string;
          parent_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          data_room_id?: string | null;
          id?: string;
          name: string;
          parent_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          data_room_id?: string | null;
          id?: string;
          name?: string;
          parent_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "data_room_folders_data_room_id_fkey";
            columns: ["data_room_id"];
            isOneToOne: false;
            referencedRelation: "data_rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "data_room_folders_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "data_room_folders";
            referencedColumns: ["id"];
          },
        ];
      };
      data_room_shares: {
        Row: {
          access_key: string | null;
          created_at: string | null;
          created_by: string | null;
          current_downloads: number | null;
          expires_at: string | null;
          file_id: string | null;
          folder_id: string | null;
          id: string;
          max_downloads: number | null;
          password_hash: string | null;
        };
        Insert: {
          access_key?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          current_downloads?: number | null;
          expires_at?: string | null;
          file_id?: string | null;
          folder_id?: string | null;
          id?: string;
          max_downloads?: number | null;
          password_hash?: string | null;
        };
        Update: {
          access_key?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          current_downloads?: number | null;
          expires_at?: string | null;
          file_id?: string | null;
          folder_id?: string | null;
          id?: string;
          max_downloads?: number | null;
          password_hash?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "data_room_shares_file_id_fkey";
            columns: ["file_id"];
            isOneToOne: false;
            referencedRelation: "data_room_files";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "data_room_shares_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "data_room_folders";
            referencedColumns: ["id"];
          },
        ];
      };
      data_rooms: {
        Row: {
          client_id: string | null;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          office_id: string | null;
        };
        Insert: {
          client_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          office_id?: string | null;
        };
        Update: {
          client_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          office_id?: string | null;
        };
        Relationships: [];
      };
      document_categories: {
        Row: {
          company_id: string;
          created_at: string;
          description: string | null;
          id: string;
          name: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_categories_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      document_extractions: {
        Row: {
          company_id: string;
          confidence_score: number | null;
          created_at: string | null;
          document_id: string;
          extracted_data: Json;
          extraction_type: string;
          id: string;
          is_validated: boolean | null;
          updated_at: string | null;
          validated_by: string | null;
        };
        Insert: {
          company_id: string;
          confidence_score?: number | null;
          created_at?: string | null;
          document_id: string;
          extracted_data: Json;
          extraction_type: string;
          id?: string;
          is_validated?: boolean | null;
          updated_at?: string | null;
          validated_by?: string | null;
        };
        Update: {
          company_id?: string;
          confidence_score?: number | null;
          created_at?: string | null;
          document_id?: string;
          extracted_data?: Json;
          extraction_type?: string;
          id?: string;
          is_validated?: boolean | null;
          updated_at?: string | null;
          validated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "document_extractions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_extractions_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      document_signatures: {
        Row: {
          certificate_url: string | null;
          company_id: string;
          contract_id: string | null;
          created_at: string;
          document_id: string | null;
          evidence_data: Json | null;
          external_id: string | null;
          hash: string | null;
          id: string;
          provider_name: string;
          signed_at: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          certificate_url?: string | null;
          company_id: string;
          contract_id?: string | null;
          created_at?: string;
          document_id?: string | null;
          evidence_data?: Json | null;
          external_id?: string | null;
          hash?: string | null;
          id?: string;
          provider_name: string;
          signed_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          certificate_url?: string | null;
          company_id?: string;
          contract_id?: string | null;
          created_at?: string;
          document_id?: string | null;
          evidence_data?: Json | null;
          external_id?: string | null;
          hash?: string | null;
          id?: string;
          provider_name?: string;
          signed_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_signatures_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_signatures_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_signatures_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      document_versions: {
        Row: {
          company_id: string;
          created_at: string;
          created_by: string | null;
          document_id: string;
          file_path: string;
          file_size: number | null;
          id: string;
          storage_id: string | null;
          version: number;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          document_id: string;
          file_path: string;
          file_size?: number | null;
          id?: string;
          storage_id?: string | null;
          version: number;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          document_id?: string;
          file_path?: string;
          file_size?: number | null;
          id?: string;
          storage_id?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "document_versions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_versions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_versions_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      documents: {
        Row: {
          category_id: string | null;
          client_id: string | null;
          company_id: string;
          contract_id: string | null;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          file_path: string;
          file_size: number | null;
          file_type: string | null;
          id: string;
          name: string;
          portal_visible: boolean | null;
          process_id: string | null;
          storage_id: string | null;
          tags: string[] | null;
          updated_at: string;
          version: number | null;
        };
        Insert: {
          category_id?: string | null;
          client_id?: string | null;
          company_id: string;
          contract_id?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          file_path: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          name: string;
          portal_visible?: boolean | null;
          process_id?: string | null;
          storage_id?: string | null;
          tags?: string[] | null;
          updated_at?: string;
          version?: number | null;
        };
        Update: {
          category_id?: string | null;
          client_id?: string | null;
          company_id?: string;
          contract_id?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          file_path?: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          name?: string;
          portal_visible?: boolean | null;
          process_id?: string | null;
          storage_id?: string | null;
          tags?: string[] | null;
          updated_at?: string;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "documents_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "document_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      event_reminders: {
        Row: {
          company_id: string;
          created_at: string;
          event_id: string | null;
          id: string;
          reminder_time: string;
          reminder_type: string;
          sent_at: string | null;
          task_id: string | null;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          event_id?: string | null;
          id?: string;
          reminder_time: string;
          reminder_type: string;
          sent_at?: string | null;
          task_id?: string | null;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          event_id?: string | null;
          id?: string;
          reminder_time?: string;
          reminder_type?: string;
          sent_at?: string | null;
          task_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_reminders_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_reminders_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "calendar_events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_reminders_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      feature_flags: {
        Row: {
          company_id: string | null;
          created_at: string | null;
          description: string | null;
          id: string;
          is_enabled: boolean | null;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          company_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_enabled?: boolean | null;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          company_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_enabled?: boolean | null;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "feature_flags_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      financial_accounts: {
        Row: {
          balance: number | null;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          id: string;
          name: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          balance?: number | null;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          name: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          balance?: number | null;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          name?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financial_accounts_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      financial_categories: {
        Row: {
          company_id: string;
          created_at: string;
          id: string;
          name: string;
          type: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          id?: string;
          name: string;
          type: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financial_categories_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      financial_installment_plans: {
        Row: {
          company_id: string;
          created_at: string;
          description: string | null;
          id: string;
          installments_count: number;
          total_amount: number;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          installments_count: number;
          total_amount: number;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          installments_count?: number;
          total_amount?: number;
        };
        Relationships: [
          {
            foreignKeyName: "financial_installment_plans_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      financial_transactions: {
        Row: {
          account_id: string;
          amount: number;
          category: string | null;
          category_id: string | null;
          client_id: string | null;
          company_id: string;
          contract_id: string | null;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          fee_id: string | null;
          id: string;
          installment_number: number | null;
          payment_method: string | null;
          plan_id: string | null;
          process_id: string | null;
          recurring: boolean | null;
          status: string;
          total_installments: number | null;
          transaction_date: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          account_id: string;
          amount: number;
          category?: string | null;
          category_id?: string | null;
          client_id?: string | null;
          company_id: string;
          contract_id?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          fee_id?: string | null;
          id?: string;
          installment_number?: number | null;
          payment_method?: string | null;
          plan_id?: string | null;
          process_id?: string | null;
          recurring?: boolean | null;
          status?: string;
          total_installments?: number | null;
          transaction_date?: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          account_id?: string;
          amount?: number;
          category?: string | null;
          category_id?: string | null;
          client_id?: string | null;
          company_id?: string;
          contract_id?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          fee_id?: string | null;
          id?: string;
          installment_number?: number | null;
          payment_method?: string | null;
          plan_id?: string | null;
          process_id?: string | null;
          recurring?: boolean | null;
          status?: string;
          total_installments?: number | null;
          transaction_date?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financial_transactions_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "financial_accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "financial_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_fee_id_fkey";
            columns: ["fee_id"];
            isOneToOne: false;
            referencedRelation: "process_fees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "financial_installment_plans";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financial_transactions_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      finops_budgets: {
        Row: {
          alert_threshold_percent: number | null;
          company_id: string;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          last_alert_at: string | null;
          monthly_limit: number;
        };
        Insert: {
          alert_threshold_percent?: number | null;
          company_id: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          last_alert_at?: string | null;
          monthly_limit: number;
        };
        Update: {
          alert_threshold_percent?: number | null;
          company_id?: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          last_alert_at?: string | null;
          monthly_limit?: number;
        };
        Relationships: [
          {
            foreignKeyName: "finops_budgets_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      finops_provider_rates: {
        Row: {
          created_at: string | null;
          currency: string | null;
          id: string;
          is_active: boolean | null;
          provider: string;
          resource_type: string;
          unit_price: number;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          currency?: string | null;
          id?: string;
          is_active?: boolean | null;
          provider: string;
          resource_type: string;
          unit_price: number;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          currency?: string | null;
          id?: string;
          is_active?: boolean | null;
          provider?: string;
          resource_type?: string;
          unit_price?: number;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      finops_usage_logs: {
        Row: {
          company_id: string;
          cost_estimated: number;
          created_at: string | null;
          entity_id: string | null;
          entity_type: string | null;
          id: string;
          metadata: Json | null;
          provider: string;
          quantity: number;
          resource_type: string;
          user_id: string | null;
        };
        Insert: {
          company_id: string;
          cost_estimated: number;
          created_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          id?: string;
          metadata?: Json | null;
          provider: string;
          quantity: number;
          resource_type: string;
          user_id?: string | null;
        };
        Update: {
          company_id?: string;
          cost_estimated?: number;
          created_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          id?: string;
          metadata?: Json | null;
          provider?: string;
          quantity?: number;
          resource_type?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "finops_usage_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      global_settings: {
        Row: {
          description: string | null;
          id: string;
          key: string;
          updated_at: string | null;
          value: Json;
        };
        Insert: {
          description?: string | null;
          id?: string;
          key: string;
          updated_at?: string | null;
          value: Json;
        };
        Update: {
          description?: string | null;
          id?: string;
          key?: string;
          updated_at?: string | null;
          value?: Json;
        };
        Relationships: [];
      };
      gmail_attachments: {
        Row: {
          created_at: string | null;
          filename: string;
          google_attachment_id: string;
          id: string;
          message_id: string;
          mime_type: string | null;
          size_bytes: number | null;
          storage_path: string | null;
        };
        Insert: {
          created_at?: string | null;
          filename: string;
          google_attachment_id: string;
          id?: string;
          message_id: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          storage_path?: string | null;
        };
        Update: {
          created_at?: string | null;
          filename?: string;
          google_attachment_id?: string;
          id?: string;
          message_id?: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          storage_path?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "gmail_attachments_message_id_fkey";
            columns: ["message_id"];
            isOneToOne: false;
            referencedRelation: "gmail_messages";
            referencedColumns: ["id"];
          },
        ];
      };
      gmail_audit_logs: {
        Row: {
          action: string;
          company_id: string;
          created_at: string | null;
          entity_id: string | null;
          entity_type: string | null;
          google_message_id: string | null;
          id: string;
          status: string;
          user_id: string;
        };
        Insert: {
          action: string;
          company_id: string;
          created_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          google_message_id?: string | null;
          id?: string;
          status: string;
          user_id: string;
        };
        Update: {
          action?: string;
          company_id?: string;
          created_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          google_message_id?: string | null;
          id?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmail_audit_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      gmail_messages: {
        Row: {
          body_html: string | null;
          client_id: string | null;
          company_id: string;
          contract_id: string | null;
          created_at: string | null;
          document_id: string | null;
          from_address: string | null;
          google_message_id: string;
          google_thread_id: string;
          has_attachments: boolean | null;
          id: string;
          metadata: Json | null;
          process_id: string | null;
          received_at: string | null;
          snippet: string | null;
          subject: string | null;
          to_address: string | null;
          user_id: string;
        };
        Insert: {
          body_html?: string | null;
          client_id?: string | null;
          company_id: string;
          contract_id?: string | null;
          created_at?: string | null;
          document_id?: string | null;
          from_address?: string | null;
          google_message_id: string;
          google_thread_id: string;
          has_attachments?: boolean | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          received_at?: string | null;
          snippet?: string | null;
          subject?: string | null;
          to_address?: string | null;
          user_id: string;
        };
        Update: {
          body_html?: string | null;
          client_id?: string | null;
          company_id?: string;
          contract_id?: string | null;
          created_at?: string | null;
          document_id?: string | null;
          from_address?: string | null;
          google_message_id?: string;
          google_thread_id?: string;
          has_attachments?: boolean | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string | null;
          received_at?: string | null;
          snippet?: string | null;
          subject?: string | null;
          to_address?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmail_messages_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmail_messages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmail_messages_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmail_messages_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmail_messages_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      gmail_sync_settings: {
        Row: {
          company_id: string;
          created_at: string | null;
          id: string;
          is_auto_sync_enabled: boolean | null;
          last_message_id: string | null;
          last_sync_at: string | null;
          sync_received: boolean | null;
          sync_sent: boolean | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_message_id?: string | null;
          last_sync_at?: string | null;
          sync_received?: boolean | null;
          sync_sent?: boolean | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_message_id?: string | null;
          last_sync_at?: string | null;
          sync_received?: boolean | null;
          sync_sent?: boolean | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmail_sync_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_calendar_events_map: {
        Row: {
          company_id: string;
          google_event_id: string;
          id: string;
          internal_event_id: string;
          last_modified_at: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          google_event_id: string;
          id?: string;
          internal_event_id: string;
          last_modified_at?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          google_event_id?: string;
          id?: string;
          internal_event_id?: string;
          last_modified_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_calendar_events_map_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_calendar_sync_settings: {
        Row: {
          company_id: string;
          created_at: string | null;
          google_calendar_id: string | null;
          id: string;
          is_auto_sync_enabled: boolean | null;
          last_sync_at: string | null;
          sync_audiences: boolean | null;
          sync_deadlines: boolean | null;
          sync_meetings: boolean | null;
          sync_tasks: boolean | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          google_calendar_id?: string | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_sync_at?: string | null;
          sync_audiences?: boolean | null;
          sync_deadlines?: boolean | null;
          sync_meetings?: boolean | null;
          sync_tasks?: boolean | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          google_calendar_id?: string | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_sync_at?: string | null;
          sync_audiences?: boolean | null;
          sync_deadlines?: boolean | null;
          sync_meetings?: boolean | null;
          sync_tasks?: boolean | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_calendar_sync_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_contacts_duplicates: {
        Row: {
          company_id: string;
          created_at: string | null;
          crm_client_id: string | null;
          google_contact_data: Json;
          google_contact_id: string;
          id: string;
          similarity_score: number | null;
          status: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          crm_client_id?: string | null;
          google_contact_data: Json;
          google_contact_id: string;
          id?: string;
          similarity_score?: number | null;
          status?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          crm_client_id?: string | null;
          google_contact_data?: Json;
          google_contact_id?: string;
          id?: string;
          similarity_score?: number | null;
          status?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_contacts_duplicates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "google_contacts_duplicates_crm_client_id_fkey";
            columns: ["crm_client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      google_contacts_map: {
        Row: {
          client_id: string;
          company_id: string;
          google_contact_id: string;
          google_etag: string | null;
          id: string;
          last_synced_at: string | null;
          user_id: string;
        };
        Insert: {
          client_id: string;
          company_id: string;
          google_contact_id: string;
          google_etag?: string | null;
          id?: string;
          last_synced_at?: string | null;
          user_id: string;
        };
        Update: {
          client_id?: string;
          company_id?: string;
          google_contact_id?: string;
          google_etag?: string | null;
          id?: string;
          last_synced_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_contacts_map_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "google_contacts_map_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_contacts_sync_settings: {
        Row: {
          company_id: string;
          created_at: string | null;
          duplicate_handling: string | null;
          id: string;
          is_auto_sync_enabled: boolean | null;
          last_sync_at: string | null;
          sync_direction: string | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          duplicate_handling?: string | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_sync_at?: string | null;
          sync_direction?: string | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          duplicate_handling?: string | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_sync_at?: string | null;
          sync_direction?: string | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_contacts_sync_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_drive_audit_logs: {
        Row: {
          action: string;
          company_id: string;
          created_at: string | null;
          entity_id: string | null;
          entity_type: string | null;
          google_file_id: string | null;
          id: string;
          metadata: Json | null;
          status: string;
          user_id: string;
        };
        Insert: {
          action: string;
          company_id: string;
          created_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          google_file_id?: string | null;
          id?: string;
          metadata?: Json | null;
          status: string;
          user_id: string;
        };
        Update: {
          action?: string;
          company_id?: string;
          created_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          google_file_id?: string | null;
          id?: string;
          metadata?: Json | null;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_drive_audit_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_drive_files_map: {
        Row: {
          company_id: string;
          entity_type: string;
          google_file_id: string;
          google_parent_id: string | null;
          google_webview_link: string | null;
          id: string;
          internal_entity_id: string;
          last_modified_at: string | null;
          user_id: string;
          version_count: number | null;
        };
        Insert: {
          company_id: string;
          entity_type: string;
          google_file_id: string;
          google_parent_id?: string | null;
          google_webview_link?: string | null;
          id?: string;
          internal_entity_id: string;
          last_modified_at?: string | null;
          user_id: string;
          version_count?: number | null;
        };
        Update: {
          company_id?: string;
          entity_type?: string;
          google_file_id?: string;
          google_parent_id?: string | null;
          google_webview_link?: string | null;
          id?: string;
          internal_entity_id?: string;
          last_modified_at?: string | null;
          user_id?: string;
          version_count?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "google_drive_files_map_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_drive_sync_settings: {
        Row: {
          company_id: string;
          created_at: string | null;
          folder_structure_created: boolean | null;
          id: string;
          is_auto_sync_enabled: boolean | null;
          last_sync_at: string | null;
          root_folder_id: string | null;
          root_folder_name: string | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          folder_structure_created?: boolean | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_sync_at?: string | null;
          root_folder_id?: string | null;
          root_folder_name?: string | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          folder_structure_created?: boolean | null;
          id?: string;
          is_auto_sync_enabled?: boolean | null;
          last_sync_at?: string | null;
          root_folder_id?: string | null;
          root_folder_name?: string | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_drive_sync_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      google_sync_audit_logs: {
        Row: {
          company_id: string;
          created_at: string | null;
          direction: string;
          error_details: string | null;
          event_count: number | null;
          id: string;
          status: string;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          direction: string;
          error_details?: string | null;
          event_count?: number | null;
          id?: string;
          status: string;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          direction?: string;
          error_details?: string | null;
          event_count?: number | null;
          id?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "google_sync_audit_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      jurisprudence: {
        Row: {
          created_at: string | null;
          date: string;
          embedding: string | null;
          full_text: string | null;
          id: string;
          process_number: string;
          relator: string | null;
          summary: string;
          tags: string[] | null;
          tribunal: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          date: string;
          embedding?: string | null;
          full_text?: string | null;
          id?: string;
          process_number: string;
          relator?: string | null;
          summary: string;
          tags?: string[] | null;
          tribunal: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          date?: string;
          embedding?: string | null;
          full_text?: string | null;
          id?: string;
          process_number?: string;
          relator?: string | null;
          summary?: string;
          tags?: string[] | null;
          tribunal?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      jurisprudence_documents: {
        Row: {
          category: string | null;
          class: string | null;
          company_id: string;
          content: string | null;
          created_at: string | null;
          document_date: string;
          embedding: string | null;
          id: string;
          legal_basis: string | null;
          number: string | null;
          reporter: string | null;
          source_link: string | null;
          subject: string | null;
          summary: string | null;
          tags: string[] | null;
          tribunal: string;
          type: string | null;
          updated_at: string | null;
        };
        Insert: {
          category?: string | null;
          class?: string | null;
          company_id: string;
          content?: string | null;
          created_at?: string | null;
          document_date: string;
          embedding?: string | null;
          id?: string;
          legal_basis?: string | null;
          number?: string | null;
          reporter?: string | null;
          source_link?: string | null;
          subject?: string | null;
          summary?: string | null;
          tags?: string[] | null;
          tribunal: string;
          type?: string | null;
          updated_at?: string | null;
        };
        Update: {
          category?: string | null;
          class?: string | null;
          company_id?: string;
          content?: string | null;
          created_at?: string | null;
          document_date?: string;
          embedding?: string | null;
          id?: string;
          legal_basis?: string | null;
          number?: string | null;
          reporter?: string | null;
          source_link?: string | null;
          subject?: string | null;
          summary?: string | null;
          tags?: string[] | null;
          tribunal?: string;
          type?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "jurisprudence_documents_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      jurisprudence_favorites: {
        Row: {
          company_id: string;
          created_at: string | null;
          document_id: string;
          id: string;
          notes: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          document_id: string;
          id?: string;
          notes?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          document_id?: string;
          id?: string;
          notes?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jurisprudence_favorites_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jurisprudence_favorites_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "jurisprudence_documents";
            referencedColumns: ["id"];
          },
        ];
      };
      jurisprudence_history: {
        Row: {
          company_id: string;
          created_at: string | null;
          filters: Json | null;
          id: string;
          query: string | null;
          results_count: number | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          filters?: Json | null;
          id?: string;
          query?: string | null;
          results_count?: number | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          filters?: Json | null;
          id?: string;
          query?: string | null;
          results_count?: number | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jurisprudence_history_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      knowledge_chunks: {
        Row: {
          chunk_index: number;
          company_id: string;
          content: string;
          created_at: string;
          document_id: string;
          id: string;
          metadata: Json | null;
        };
        Insert: {
          chunk_index: number;
          company_id: string;
          content: string;
          created_at?: string;
          document_id: string;
          id?: string;
          metadata?: Json | null;
        };
        Update: {
          chunk_index?: number;
          company_id?: string;
          content?: string;
          created_at?: string;
          document_id?: string;
          id?: string;
          metadata?: Json | null;
        };
        Relationships: [
          {
            foreignKeyName: "knowledge_chunks_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "knowledge_chunks_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "knowledge_documents";
            referencedColumns: ["id"];
          },
        ];
      };
      knowledge_documents: {
        Row: {
          category: string;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          document_type: string | null;
          embedding: string | null;
          file_path: string;
          file_size: number | null;
          file_type: string | null;
          id: string;
          status: string | null;
          tags: string[] | null;
          title: string;
          updated_at: string;
          version: number | null;
        };
        Insert: {
          category: string;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          document_type?: string | null;
          embedding?: string | null;
          file_path: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          status?: string | null;
          tags?: string[] | null;
          title: string;
          updated_at?: string;
          version?: number | null;
        };
        Update: {
          category?: string;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          document_type?: string | null;
          embedding?: string | null;
          file_path?: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          status?: string | null;
          tags?: string[] | null;
          title?: string;
          updated_at?: string;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "knowledge_documents_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      knowledge_embeddings: {
        Row: {
          chunk_id: string;
          company_id: string;
          created_at: string;
          embedding: string | null;
          id: string;
        };
        Insert: {
          chunk_id: string;
          company_id: string;
          created_at?: string;
          embedding?: string | null;
          id?: string;
        };
        Update: {
          chunk_id?: string;
          company_id?: string;
          created_at?: string;
          embedding?: string | null;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "knowledge_embeddings_chunk_id_fkey";
            columns: ["chunk_id"];
            isOneToOne: false;
            referencedRelation: "knowledge_chunks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "knowledge_embeddings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_base: {
        Row: {
          category: string;
          content: string;
          created_at: string | null;
          external_id: string | null;
          id: string;
          metadata: Json | null;
          number: string | null;
          source_id: string | null;
          status: string | null;
          title: string;
          type: string;
          updated_at: string | null;
          version: string | null;
          year: number | null;
        };
        Insert: {
          category: string;
          content: string;
          created_at?: string | null;
          external_id?: string | null;
          id?: string;
          metadata?: Json | null;
          number?: string | null;
          source_id?: string | null;
          status?: string | null;
          title: string;
          type: string;
          updated_at?: string | null;
          version?: string | null;
          year?: number | null;
        };
        Update: {
          category?: string;
          content?: string;
          created_at?: string | null;
          external_id?: string | null;
          id?: string;
          metadata?: Json | null;
          number?: string | null;
          source_id?: string | null;
          status?: string | null;
          title?: string;
          type?: string;
          updated_at?: string | null;
          version?: string | null;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "legal_base_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "legal_data_sources";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_data_sources: {
        Row: {
          category: string;
          created_at: string | null;
          frequency: string | null;
          id: string;
          last_sync: string | null;
          metadata: Json | null;
          name: string;
          status: string | null;
          updated_at: string | null;
          url: string;
        };
        Insert: {
          category: string;
          created_at?: string | null;
          frequency?: string | null;
          id?: string;
          last_sync?: string | null;
          metadata?: Json | null;
          name: string;
          status?: string | null;
          updated_at?: string | null;
          url: string;
        };
        Update: {
          category?: string;
          created_at?: string | null;
          frequency?: string | null;
          id?: string;
          last_sync?: string | null;
          metadata?: Json | null;
          name?: string;
          status?: string | null;
          updated_at?: string | null;
          url?: string;
        };
        Relationships: [];
      };
      legal_documents: {
        Row: {
          article: string | null;
          content: string;
          created_at: string | null;
          document_type: string;
          embedding: string | null;
          id: string;
          law_name: string;
          law_number: string | null;
          metadata: Json | null;
          source: string;
          title: string | null;
          updated_at: string | null;
        };
        Insert: {
          article?: string | null;
          content: string;
          created_at?: string | null;
          document_type: string;
          embedding?: string | null;
          id?: string;
          law_name: string;
          law_number?: string | null;
          metadata?: Json | null;
          source: string;
          title?: string | null;
          updated_at?: string | null;
        };
        Update: {
          article?: string | null;
          content?: string;
          created_at?: string | null;
          document_type?: string;
          embedding?: string | null;
          id?: string;
          law_name?: string;
          law_number?: string | null;
          metadata?: Json | null;
          source?: string;
          title?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      legal_draft_templates: {
        Row: {
          category: string;
          company_id: string;
          content: string;
          created_at: string | null;
          id: string;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          category: string;
          company_id: string;
          content: string;
          created_at?: string | null;
          id?: string;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          category?: string;
          company_id?: string;
          content?: string;
          created_at?: string | null;
          id?: string;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "legal_draft_templates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_draft_versions: {
        Row: {
          content: string;
          created_at: string | null;
          draft_id: string;
          id: string;
          version: number;
        };
        Insert: {
          content: string;
          created_at?: string | null;
          draft_id: string;
          id?: string;
          version: number;
        };
        Update: {
          content?: string;
          created_at?: string | null;
          draft_id?: string;
          id?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "legal_draft_versions_draft_id_fkey";
            columns: ["draft_id"];
            isOneToOne: false;
            referencedRelation: "legal_drafts";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_drafts: {
        Row: {
          category: string;
          client_id: string | null;
          company_id: string;
          content: string;
          created_at: string | null;
          id: string;
          process_id: string | null;
          status: string | null;
          template_id: string | null;
          title: string;
          updated_at: string | null;
          user_id: string;
          version: number | null;
        };
        Insert: {
          category: string;
          client_id?: string | null;
          company_id: string;
          content: string;
          created_at?: string | null;
          id?: string;
          process_id?: string | null;
          status?: string | null;
          template_id?: string | null;
          title: string;
          updated_at?: string | null;
          user_id: string;
          version?: number | null;
        };
        Update: {
          category?: string;
          client_id?: string | null;
          company_id?: string;
          content?: string;
          created_at?: string | null;
          id?: string;
          process_id?: string | null;
          status?: string | null;
          template_id?: string | null;
          title?: string;
          updated_at?: string | null;
          user_id?: string;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "legal_drafts_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "legal_drafts_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "legal_drafts_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "legal_drafts_template_id_fkey";
            columns: ["template_id"];
            isOneToOne: false;
            referencedRelation: "legal_draft_templates";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_entities: {
        Row: {
          birth_date: string | null;
          cnpj: string | null;
          company_id: string;
          contact_name: string | null;
          cpf: string | null;
          created_at: string;
          deleted_at: string | null;
          foundation_date: string | null;
          gender: string | null;
          id: string;
          legal_name: string | null;
          marital_status: string | null;
          municipal_registration: string | null;
          nationality: string | null;
          notes: string | null;
          occupation: string | null;
          responsible_name: string | null;
          rg: string | null;
          state_registration: string | null;
          trade_name: string | null;
          type: string;
          updated_at: string;
        };
        Insert: {
          birth_date?: string | null;
          cnpj?: string | null;
          company_id: string;
          contact_name?: string | null;
          cpf?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          foundation_date?: string | null;
          gender?: string | null;
          id?: string;
          legal_name?: string | null;
          marital_status?: string | null;
          municipal_registration?: string | null;
          nationality?: string | null;
          notes?: string | null;
          occupation?: string | null;
          responsible_name?: string | null;
          rg?: string | null;
          state_registration?: string | null;
          trade_name?: string | null;
          type: string;
          updated_at?: string;
        };
        Update: {
          birth_date?: string | null;
          cnpj?: string | null;
          company_id?: string;
          contact_name?: string | null;
          cpf?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          foundation_date?: string | null;
          gender?: string | null;
          id?: string;
          legal_name?: string | null;
          marital_status?: string | null;
          municipal_registration?: string | null;
          nationality?: string | null;
          notes?: string | null;
          occupation?: string | null;
          responsible_name?: string | null;
          rg?: string | null;
          state_registration?: string | null;
          trade_name?: string | null;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "legal_entities_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_ingestion_logs: {
        Row: {
          created_at: string | null;
          duration_ms: number | null;
          error_message: string | null;
          id: string;
          items_created: number | null;
          items_processed: number | null;
          items_updated: number | null;
          source_id: string | null;
          status: string;
        };
        Insert: {
          created_at?: string | null;
          duration_ms?: number | null;
          error_message?: string | null;
          id?: string;
          items_created?: number | null;
          items_processed?: number | null;
          items_updated?: number | null;
          source_id?: string | null;
          status: string;
        };
        Update: {
          created_at?: string | null;
          duration_ms?: number | null;
          error_message?: string | null;
          id?: string;
          items_created?: number | null;
          items_processed?: number | null;
          items_updated?: number | null;
          source_id?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "legal_ingestion_logs_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "legal_data_sources";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_research_logs: {
        Row: {
          company_id: string;
          created_at: string | null;
          filters: Json | null;
          id: string;
          query: string;
          relevance_score: number | null;
          sources_cited: Json | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          filters?: Json | null;
          id?: string;
          query: string;
          relevance_score?: number | null;
          sources_cited?: Json | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          filters?: Json | null;
          id?: string;
          query?: string;
          relevance_score?: number | null;
          sources_cited?: Json | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "legal_research_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_search_cache: {
        Row: {
          created_at: string | null;
          expires_at: string;
          id: string;
          query_params: Json;
          response_data: Json;
          source_type: string;
        };
        Insert: {
          created_at?: string | null;
          expires_at: string;
          id?: string;
          query_params: Json;
          response_data: Json;
          source_type: string;
        };
        Update: {
          created_at?: string | null;
          expires_at?: string;
          id?: string;
          query_params?: Json;
          response_data?: Json;
          source_type?: string;
        };
        Relationships: [];
      };
      legal_sources: {
        Row: {
          base_url: string | null;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
        };
        Insert: {
          base_url?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
        };
        Update: {
          base_url?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
        };
        Relationships: [];
      };
      legal_vectors: {
        Row: {
          content: string;
          created_at: string | null;
          embedding: string | null;
          id: string;
          metadata: Json | null;
          parent_id: string | null;
          tokens: number | null;
        };
        Insert: {
          content: string;
          created_at?: string | null;
          embedding?: string | null;
          id?: string;
          metadata?: Json | null;
          parent_id?: string | null;
          tokens?: number | null;
        };
        Update: {
          content?: string;
          created_at?: string | null;
          embedding?: string | null;
          id?: string;
          metadata?: Json | null;
          parent_id?: string | null;
          tokens?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "legal_vectors_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "legal_base";
            referencedColumns: ["id"];
          },
        ];
      };
      marketplace_categories: {
        Row: {
          created_at: string | null;
          description: string | null;
          icon: string | null;
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          icon?: string | null;
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          icon?: string | null;
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      marketplace_favorites: {
        Row: {
          created_at: string | null;
          item_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          item_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          item_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "marketplace_favorites_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "marketplace_items";
            referencedColumns: ["id"];
          },
        ];
      };
      marketplace_items: {
        Row: {
          avg_rating: number | null;
          category_id: string | null;
          company_id: string | null;
          content: Json;
          created_at: string | null;
          description: string | null;
          id: string;
          install_count: number | null;
          metadata: Json | null;
          owner_id: string;
          price_estimated: number | null;
          tags: string[] | null;
          title: string;
          type: string;
          updated_at: string | null;
          visibility: string;
        };
        Insert: {
          avg_rating?: number | null;
          category_id?: string | null;
          company_id?: string | null;
          content: Json;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          install_count?: number | null;
          metadata?: Json | null;
          owner_id: string;
          price_estimated?: number | null;
          tags?: string[] | null;
          title: string;
          type: string;
          updated_at?: string | null;
          visibility?: string;
        };
        Update: {
          avg_rating?: number | null;
          category_id?: string | null;
          company_id?: string | null;
          content?: Json;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          install_count?: number | null;
          metadata?: Json | null;
          owner_id?: string;
          price_estimated?: number | null;
          tags?: string[] | null;
          title?: string;
          type?: string;
          updated_at?: string | null;
          visibility?: string;
        };
        Relationships: [
          {
            foreignKeyName: "marketplace_items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "marketplace_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "marketplace_items_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      marketplace_ratings: {
        Row: {
          comment: string | null;
          created_at: string | null;
          id: string;
          item_id: string;
          rating: number;
          user_id: string;
        };
        Insert: {
          comment?: string | null;
          created_at?: string | null;
          id?: string;
          item_id: string;
          rating: number;
          user_id: string;
        };
        Update: {
          comment?: string | null;
          created_at?: string | null;
          id?: string;
          item_id?: string;
          rating?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "marketplace_ratings_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "marketplace_items";
            referencedColumns: ["id"];
          },
        ];
      };
      master_plans: {
        Row: {
          created_at: string | null;
          description: string | null;
          features: Json | null;
          id: string;
          is_active: boolean | null;
          name: string;
          price_monthly: number;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          features?: Json | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          price_monthly: number;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          features?: Json | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          price_monthly?: number;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      master_subscriptions: {
        Row: {
          company_id: string;
          created_at: string | null;
          current_period_end: string;
          current_period_start: string | null;
          id: string;
          plan_id: string;
          status: string;
          updated_at: string | null;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          current_period_end: string;
          current_period_start?: string | null;
          id?: string;
          plan_id: string;
          status?: string;
          updated_at?: string | null;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          current_period_end?: string;
          current_period_start?: string | null;
          id?: string;
          plan_id?: string;
          status?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "master_subscriptions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "master_subscriptions_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "master_plans";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          company_id: string;
          content: string;
          created_at: string;
          id: string;
          read_at: string | null;
          title: string;
          user_id: string;
        };
        Insert: {
          company_id: string;
          content: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          company_id?: string;
          content?: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      ocr_processing_logs: {
        Row: {
          company_id: string;
          created_at: string | null;
          document_id: string | null;
          error_message: string | null;
          file_type: string | null;
          id: string;
          status: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          document_id?: string | null;
          error_message?: string | null;
          file_type?: string | null;
          id?: string;
          status: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          document_id?: string | null;
          error_message?: string | null;
          file_type?: string | null;
          id?: string;
          status?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ocr_processing_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ocr_processing_logs_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      ocr_suggestions: {
        Row: {
          company_id: string;
          created_at: string | null;
          extraction_id: string;
          id: string;
          status: string;
          suggested_data: Json;
          target_entity: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          extraction_id: string;
          id?: string;
          status: string;
          suggested_data: Json;
          target_entity: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          extraction_id?: string;
          id?: string;
          status?: string;
          suggested_data?: Json;
          target_entity?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ocr_suggestions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ocr_suggestions_extraction_id_fkey";
            columns: ["extraction_id"];
            isOneToOne: false;
            referencedRelation: "document_extractions";
            referencedColumns: ["id"];
          },
        ];
      };
      permissions: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      plans: {
        Row: {
          created_at: string | null;
          description: string | null;
          features: Json | null;
          id: string;
          is_active: boolean | null;
          max_ai_queries: number | null;
          max_storage_gb: number | null;
          max_users: number | null;
          name: string;
          price_monthly: number;
          price_yearly: number;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          features?: Json | null;
          id?: string;
          is_active?: boolean | null;
          max_ai_queries?: number | null;
          max_storage_gb?: number | null;
          max_users?: number | null;
          name: string;
          price_monthly: number;
          price_yearly: number;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          features?: Json | null;
          id?: string;
          is_active?: boolean | null;
          max_ai_queries?: number | null;
          max_storage_gb?: number | null;
          max_users?: number | null;
          name?: string;
          price_monthly?: number;
          price_yearly?: number;
        };
        Relationships: [];
      };
      process_classes: {
        Row: {
          company_id: string;
          created_at: string;
          id: string;
          name: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_classes_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      process_events: {
        Row: {
          company_id: string;
          created_at: string;
          description: string | null;
          event_date: string;
          external_id: string | null;
          id: string;
          metadata: Json | null;
          process_id: string;
          source: string | null;
          title: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          description?: string | null;
          event_date?: string;
          external_id?: string | null;
          id?: string;
          metadata?: Json | null;
          process_id: string;
          source?: string | null;
          title: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          description?: string | null;
          event_date?: string;
          external_id?: string | null;
          id?: string;
          metadata?: Json | null;
          process_id?: string;
          source?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_events_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_events_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      process_fees: {
        Row: {
          amount: number;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          due_date: string | null;
          id: string;
          notes: string | null;
          process_id: string;
          status: string | null;
          type: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          due_date?: string | null;
          id?: string;
          notes?: string | null;
          process_id: string;
          status?: string | null;
          type: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          due_date?: string | null;
          id?: string;
          notes?: string | null;
          process_id?: string;
          status?: string | null;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_fees_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_fees_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      process_parties: {
        Row: {
          client_id: string | null;
          company_id: string;
          created_at: string;
          id: string;
          name: string;
          process_id: string;
          role: string | null;
          tax_id: string | null;
          type: string;
        };
        Insert: {
          client_id?: string | null;
          company_id: string;
          created_at?: string;
          id?: string;
          name: string;
          process_id: string;
          role?: string | null;
          tax_id?: string | null;
          type: string;
        };
        Update: {
          client_id?: string | null;
          company_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
          process_id?: string;
          role?: string | null;
          tax_id?: string | null;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_parties_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_parties_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_parties_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      process_reminders: {
        Row: {
          assigned_to: string | null;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          due_date: string;
          id: string;
          priority: string | null;
          process_id: string;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          assigned_to?: string | null;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          due_date: string;
          id?: string;
          priority?: string | null;
          process_id: string;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          assigned_to?: string | null;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          due_date?: string;
          id?: string;
          priority?: string | null;
          process_id?: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_reminders_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_reminders_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_reminders_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      process_sources: {
        Row: {
          base_url: string | null;
          company_id: string;
          config: Json | null;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          source_type: string;
          updated_at: string | null;
        };
        Insert: {
          base_url?: string | null;
          company_id: string;
          config?: Json | null;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          source_type: string;
          updated_at?: string | null;
        };
        Update: {
          base_url?: string | null;
          company_id?: string;
          config?: Json | null;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          source_type?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "process_sources_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      process_subjects: {
        Row: {
          company_id: string;
          created_at: string;
          id: string;
          name: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_subjects_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      process_sync_logs: {
        Row: {
          company_id: string;
          created_at: string | null;
          error_message: string | null;
          finished_at: string | null;
          id: string;
          items_synced: number | null;
          process_id: string | null;
          source_id: string | null;
          started_at: string | null;
          status: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          error_message?: string | null;
          finished_at?: string | null;
          id?: string;
          items_synced?: number | null;
          process_id?: string | null;
          source_id?: string | null;
          started_at?: string | null;
          status: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          error_message?: string | null;
          finished_at?: string | null;
          id?: string;
          items_synced?: number | null;
          process_id?: string | null;
          source_id?: string | null;
          started_at?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_sync_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_sync_logs_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_sync_logs_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "process_sources";
            referencedColumns: ["id"];
          },
        ];
      };
      process_updates: {
        Row: {
          company_id: string;
          created_at: string | null;
          description: string | null;
          external_id: string | null;
          id: string;
          is_processed: boolean | null;
          metadata: Json | null;
          process_id: string;
          processed_at: string | null;
          processed_by: string | null;
          title: string;
          update_date: string;
          update_type: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          description?: string | null;
          external_id?: string | null;
          id?: string;
          is_processed?: boolean | null;
          metadata?: Json | null;
          process_id: string;
          processed_at?: string | null;
          processed_by?: string | null;
          title: string;
          update_date: string;
          update_type: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          description?: string | null;
          external_id?: string | null;
          id?: string;
          is_processed?: boolean | null;
          metadata?: Json | null;
          process_id?: string;
          processed_at?: string | null;
          processed_by?: string | null;
          title?: string;
          update_date?: string;
          update_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_updates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "process_updates_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      processes: {
        Row: {
          area: string | null;
          class_id: string | null;
          client_id: string;
          company_id: string;
          court: string | null;
          court_branch: string | null;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          id: string;
          priority: string | null;
          process_number: string | null;
          responsible_user_id: string | null;
          status: string;
          subject_id: string | null;
          title: string;
          updated_at: string;
          value: number | null;
        };
        Insert: {
          area?: string | null;
          class_id?: string | null;
          client_id: string;
          company_id: string;
          court?: string | null;
          court_branch?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          id?: string;
          priority?: string | null;
          process_number?: string | null;
          responsible_user_id?: string | null;
          status?: string;
          subject_id?: string | null;
          title: string;
          updated_at?: string;
          value?: number | null;
        };
        Update: {
          area?: string | null;
          class_id?: string | null;
          client_id?: string;
          company_id?: string;
          court?: string | null;
          court_branch?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          id?: string;
          priority?: string | null;
          process_number?: string | null;
          responsible_user_id?: string | null;
          status?: string;
          subject_id?: string | null;
          title?: string;
          updated_at?: string;
          value?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "processes_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "process_classes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "processes_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "processes_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "processes_responsible_user_id_fkey";
            columns: ["responsible_user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "processes_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "process_subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      projuris_client_map: {
        Row: {
          client_id: string;
          company_id: string;
          id: string;
          last_sync_at: string | null;
          projuris_id: string;
        };
        Insert: {
          client_id: string;
          company_id: string;
          id?: string;
          last_sync_at?: string | null;
          projuris_id: string;
        };
        Update: {
          client_id?: string;
          company_id?: string;
          id?: string;
          last_sync_at?: string | null;
          projuris_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projuris_client_map_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projuris_client_map_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      projuris_event_map: {
        Row: {
          company_id: string;
          event_id: string;
          id: string;
          last_sync_at: string | null;
          projuris_id: string;
        };
        Insert: {
          company_id: string;
          event_id: string;
          id?: string;
          last_sync_at?: string | null;
          projuris_id: string;
        };
        Update: {
          company_id?: string;
          event_id?: string;
          id?: string;
          last_sync_at?: string | null;
          projuris_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projuris_event_map_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projuris_event_map_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "calendar_events";
            referencedColumns: ["id"];
          },
        ];
      };
      projuris_process_map: {
        Row: {
          company_id: string;
          id: string;
          last_sync_at: string | null;
          process_id: string;
          projuris_id: string;
        };
        Insert: {
          company_id: string;
          id?: string;
          last_sync_at?: string | null;
          process_id: string;
          projuris_id: string;
        };
        Update: {
          company_id?: string;
          id?: string;
          last_sync_at?: string | null;
          process_id?: string;
          projuris_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projuris_process_map_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projuris_process_map_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      projuris_settings: {
        Row: {
          access_token: string | null;
          api_key: string | null;
          api_secret: string | null;
          company_id: string;
          created_at: string | null;
          expires_at: string | null;
          id: string;
          is_active: boolean | null;
          last_sync_at: string | null;
          refresh_token: string | null;
          sync_agenda: boolean | null;
          sync_clients: boolean | null;
          sync_documents: boolean | null;
          sync_processes: boolean | null;
          updated_at: string | null;
        };
        Insert: {
          access_token?: string | null;
          api_key?: string | null;
          api_secret?: string | null;
          company_id: string;
          created_at?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          last_sync_at?: string | null;
          refresh_token?: string | null;
          sync_agenda?: boolean | null;
          sync_clients?: boolean | null;
          sync_documents?: boolean | null;
          sync_processes?: boolean | null;
          updated_at?: string | null;
        };
        Update: {
          access_token?: string | null;
          api_key?: string | null;
          api_secret?: string | null;
          company_id?: string;
          created_at?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          last_sync_at?: string | null;
          refresh_token?: string | null;
          sync_agenda?: boolean | null;
          sync_clients?: boolean | null;
          sync_documents?: boolean | null;
          sync_processes?: boolean | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "projuris_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      projuris_sync_logs: {
        Row: {
          company_id: string;
          created_at: string | null;
          entity_type: string;
          error_message: string | null;
          execution_time_ms: number | null;
          finished_at: string | null;
          id: string;
          records_created: number | null;
          records_processed: number | null;
          records_updated: number | null;
          started_at: string | null;
          status: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          entity_type: string;
          error_message?: string | null;
          execution_time_ms?: number | null;
          finished_at?: string | null;
          id?: string;
          records_created?: number | null;
          records_processed?: number | null;
          records_updated?: number | null;
          started_at?: string | null;
          status: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          entity_type?: string;
          error_message?: string | null;
          execution_time_ms?: number | null;
          finished_at?: string | null;
          id?: string;
          records_created?: number | null;
          records_processed?: number | null;
          records_updated?: number | null;
          started_at?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projuris_sync_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      role_permissions: {
        Row: {
          permission_id: string;
          role_id: string;
        };
        Insert: {
          permission_id: string;
          role_id: string;
        };
        Update: {
          permission_id?: string;
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey";
            columns: ["permission_id"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      roles: {
        Row: {
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          id: string;
          name: string;
          updated_at: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "roles_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      signature_events: {
        Row: {
          company_id: string;
          created_at: string;
          description: string | null;
          event_type: string;
          id: string;
          occurred_at: string;
          raw_payload: Json | null;
          signature_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          description?: string | null;
          event_type: string;
          id?: string;
          occurred_at?: string;
          raw_payload?: Json | null;
          signature_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          description?: string | null;
          event_type?: string;
          id?: string;
          occurred_at?: string;
          raw_payload?: Json | null;
          signature_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "signature_events_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "signature_events_signature_id_fkey";
            columns: ["signature_id"];
            isOneToOne: false;
            referencedRelation: "contract_signatures";
            referencedColumns: ["id"];
          },
        ];
      };
      signature_logs: {
        Row: {
          created_at: string;
          event_type: string;
          id: string;
          payload: Json | null;
          signature_id: string;
        };
        Insert: {
          created_at?: string;
          event_type: string;
          id?: string;
          payload?: Json | null;
          signature_id: string;
        };
        Update: {
          created_at?: string;
          event_type?: string;
          id?: string;
          payload?: Json | null;
          signature_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "signature_logs_signature_id_fkey";
            columns: ["signature_id"];
            isOneToOne: false;
            referencedRelation: "document_signatures";
            referencedColumns: ["id"];
          },
        ];
      };
      signature_providers: {
        Row: {
          api_key: string | null;
          company_id: string;
          created_at: string;
          id: string;
          is_active: boolean | null;
          provider_name: string;
          settings: Json | null;
          updated_at: string;
        };
        Insert: {
          api_key?: string | null;
          company_id: string;
          created_at?: string;
          id?: string;
          is_active?: boolean | null;
          provider_name: string;
          settings?: Json | null;
          updated_at?: string;
        };
        Update: {
          api_key?: string | null;
          company_id?: string;
          created_at?: string;
          id?: string;
          is_active?: boolean | null;
          provider_name?: string;
          settings?: Json | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "signature_providers_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_manager_alerts: {
        Row: {
          alert_type: string;
          company_id: string;
          created_at: string;
          id: string;
          is_resolved: boolean | null;
          message: string;
          metadata: Json | null;
          resolved_at: string | null;
          severity: string | null;
        };
        Insert: {
          alert_type: string;
          company_id: string;
          created_at?: string;
          id?: string;
          is_resolved?: boolean | null;
          message: string;
          metadata?: Json | null;
          resolved_at?: string | null;
          severity?: string | null;
        };
        Update: {
          alert_type?: string;
          company_id?: string;
          created_at?: string;
          id?: string;
          is_resolved?: boolean | null;
          message?: string;
          metadata?: Json | null;
          resolved_at?: string | null;
          severity?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sofia_manager_alerts_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_manager_analyses: {
        Row: {
          analysis_type: string;
          company_id: string;
          created_at: string;
          created_by: string | null;
          detailed_findings: Json | null;
          id: string;
          score: number | null;
          summary: string;
        };
        Insert: {
          analysis_type: string;
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          detailed_findings?: Json | null;
          id?: string;
          score?: number | null;
          summary: string;
        };
        Update: {
          analysis_type?: string;
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          detailed_findings?: Json | null;
          id?: string;
          score?: number | null;
          summary?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sofia_manager_analyses_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sofia_manager_analyses_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_manager_recommendations: {
        Row: {
          analysis_id: string | null;
          company_id: string;
          created_at: string;
          description: string;
          id: string;
          impact_area: string | null;
          priority: string | null;
          status: string | null;
          title: string;
        };
        Insert: {
          analysis_id?: string | null;
          company_id: string;
          created_at?: string;
          description: string;
          id?: string;
          impact_area?: string | null;
          priority?: string | null;
          status?: string | null;
          title: string;
        };
        Update: {
          analysis_id?: string | null;
          company_id?: string;
          created_at?: string;
          description?: string;
          id?: string;
          impact_area?: string | null;
          priority?: string | null;
          status?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sofia_manager_recommendations_analysis_id_fkey";
            columns: ["analysis_id"];
            isOneToOne: false;
            referencedRelation: "sofia_manager_analyses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sofia_manager_recommendations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_performance_logs: {
        Row: {
          company_id: string | null;
          confidence_score: number | null;
          conversation_id: string | null;
          created_at: string | null;
          error_message: string | null;
          id: string;
          latency_ms: number | null;
          metadata: Json | null;
          provider_name: string | null;
          query_length: number | null;
          response_length: number | null;
          status: string | null;
          tokens_used: number | null;
          user_id: string | null;
          user_rating: number | null;
        };
        Insert: {
          company_id?: string | null;
          confidence_score?: number | null;
          conversation_id?: string | null;
          created_at?: string | null;
          error_message?: string | null;
          id?: string;
          latency_ms?: number | null;
          metadata?: Json | null;
          provider_name?: string | null;
          query_length?: number | null;
          response_length?: number | null;
          status?: string | null;
          tokens_used?: number | null;
          user_id?: string | null;
          user_rating?: number | null;
        };
        Update: {
          company_id?: string | null;
          confidence_score?: number | null;
          conversation_id?: string | null;
          created_at?: string | null;
          error_message?: string | null;
          id?: string;
          latency_ms?: number | null;
          metadata?: Json | null;
          provider_name?: string | null;
          query_length?: number | null;
          response_length?: number | null;
          status?: string | null;
          tokens_used?: number | null;
          user_id?: string | null;
          user_rating?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "sofia_performance_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sofia_performance_logs_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "ai_conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sofia_performance_logs_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "sofia_audit_logs";
            referencedColumns: ["conversation_id"];
          },
        ];
      };
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null;
          company_id: string;
          created_at: string | null;
          current_period_end: string | null;
          current_period_start: string | null;
          id: string;
          payment_method_id: string | null;
          plan_id: string;
          status: string;
          trial_end: string | null;
          updated_at: string | null;
        };
        Insert: {
          cancel_at_period_end?: boolean | null;
          company_id: string;
          created_at?: string | null;
          current_period_end?: string | null;
          current_period_start?: string | null;
          id?: string;
          payment_method_id?: string | null;
          plan_id: string;
          status?: string;
          trial_end?: string | null;
          updated_at?: string | null;
        };
        Update: {
          cancel_at_period_end?: boolean | null;
          company_id?: string;
          created_at?: string | null;
          current_period_end?: string | null;
          current_period_start?: string | null;
          id?: string;
          payment_method_id?: string | null;
          plan_id?: string;
          status?: string;
          trial_end?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "plans";
            referencedColumns: ["id"];
          },
        ];
      };
      system_alerts: {
        Row: {
          created_at: string | null;
          id: string;
          message: string;
          metadata: Json | null;
          resolved: boolean | null;
          severity: string;
          type: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          message: string;
          metadata?: Json | null;
          resolved?: boolean | null;
          severity: string;
          type: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          message?: string;
          metadata?: Json | null;
          resolved?: boolean | null;
          severity?: string;
          type?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          assigned_to: string | null;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          description: string | null;
          due_date: string | null;
          id: string;
          priority: string;
          process_id: string | null;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          assigned_to?: string | null;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          priority?: string;
          process_id?: string | null;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          assigned_to?: string | null;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          priority?: string;
          process_id?: string | null;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      user_activity_logs: {
        Row: {
          action: string;
          company_id: string;
          created_at: string | null;
          duration_ms: number | null;
          error_message: string | null;
          id: string;
          metadata: Json | null;
          module: string;
          session_id: string | null;
          user_id: string;
        };
        Insert: {
          action: string;
          company_id: string;
          created_at?: string | null;
          duration_ms?: number | null;
          error_message?: string | null;
          id?: string;
          metadata?: Json | null;
          module: string;
          session_id?: string | null;
          user_id: string;
        };
        Update: {
          action?: string;
          company_id?: string;
          created_at?: string | null;
          duration_ms?: number | null;
          error_message?: string | null;
          id?: string;
          metadata?: Json | null;
          module?: string;
          session_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      user_invites: {
        Row: {
          company_id: string;
          created_at: string | null;
          email: string;
          expires_at: string | null;
          id: string;
          invited_by: string | null;
          role_id: string | null;
          status: string | null;
          token: string;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          email: string;
          expires_at?: string | null;
          id?: string;
          invited_by?: string | null;
          role_id?: string | null;
          status?: string | null;
          token: string;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          email?: string;
          expires_at?: string | null;
          id?: string;
          invited_by?: string | null;
          role_id?: string | null;
          status?: string | null;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_invites_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_invites_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      users: {
        Row: {
          avatar_url: string | null;
          company_id: string;
          created_at: string;
          deleted_at: string | null;
          email: string;
          full_name: string;
          id: string;
          onboarding_completed: boolean | null;
          role_id: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          company_id: string;
          created_at?: string;
          deleted_at?: string | null;
          email: string;
          full_name: string;
          id: string;
          onboarding_completed?: boolean | null;
          role_id?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          company_id?: string;
          created_at?: string;
          deleted_at?: string | null;
          email?: string;
          full_name?: string;
          id?: string;
          onboarding_completed?: boolean | null;
          role_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "users_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "users_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_instances: {
        Row: {
          api_key: string | null;
          api_url: string | null;
          company_id: string;
          created_at: string;
          id: string;
          name: string;
          provider: string;
          settings: Json | null;
          status: string;
          updated_at: string;
          webhook_url: string | null;
        };
        Insert: {
          api_key?: string | null;
          api_url?: string | null;
          company_id: string;
          created_at?: string;
          id?: string;
          name: string;
          provider: string;
          settings?: Json | null;
          status?: string;
          updated_at?: string;
          webhook_url?: string | null;
        };
        Update: {
          api_key?: string | null;
          api_url?: string | null;
          company_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
          provider?: string;
          settings?: Json | null;
          status?: string;
          updated_at?: string;
          webhook_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "whatsapp_instances_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_messages: {
        Row: {
          client_id: string | null;
          company_id: string;
          content: string | null;
          contract_id: string | null;
          created_at: string;
          direction: string;
          document_id: string | null;
          external_id: string | null;
          from_number: string;
          id: string;
          instance_id: string;
          message_type: string;
          metadata: Json | null;
          process_id: string | null;
          status: string;
          to_number: string;
        };
        Insert: {
          client_id?: string | null;
          company_id: string;
          content?: string | null;
          contract_id?: string | null;
          created_at?: string;
          direction: string;
          document_id?: string | null;
          external_id?: string | null;
          from_number: string;
          id?: string;
          instance_id: string;
          message_type?: string;
          metadata?: Json | null;
          process_id?: string | null;
          status?: string;
          to_number: string;
        };
        Update: {
          client_id?: string | null;
          company_id?: string;
          content?: string | null;
          contract_id?: string | null;
          created_at?: string;
          direction?: string;
          document_id?: string | null;
          external_id?: string | null;
          from_number?: string;
          id?: string;
          instance_id?: string;
          message_type?: string;
          metadata?: Json | null;
          process_id?: string | null;
          status?: string;
          to_number?: string;
        };
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "whatsapp_messages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "whatsapp_messages_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "whatsapp_messages_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "whatsapp_messages_instance_id_fkey";
            columns: ["instance_id"];
            isOneToOne: false;
            referencedRelation: "whatsapp_instances";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "whatsapp_messages_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_templates: {
        Row: {
          category: string;
          company_id: string;
          content: string;
          created_at: string;
          external_id: string | null;
          id: string;
          name: string;
          status: string;
          updated_at: string;
          variables: Json | null;
        };
        Insert: {
          category: string;
          company_id: string;
          content: string;
          created_at?: string;
          external_id?: string | null;
          id?: string;
          name: string;
          status?: string;
          updated_at?: string;
          variables?: Json | null;
        };
        Update: {
          category?: string;
          company_id?: string;
          content?: string;
          created_at?: string;
          external_id?: string | null;
          id?: string;
          name?: string;
          status?: string;
          updated_at?: string;
          variables?: Json | null;
        };
        Relationships: [
          {
            foreignKeyName: "whatsapp_templates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      workflow_approvals: {
        Row: {
          approver_id: string;
          comments: string | null;
          created_at: string | null;
          decided_at: string | null;
          id: string;
          stage_id: string;
          status: string;
          workflow_run_id: string;
        };
        Insert: {
          approver_id: string;
          comments?: string | null;
          created_at?: string | null;
          decided_at?: string | null;
          id?: string;
          stage_id: string;
          status: string;
          workflow_run_id: string;
        };
        Update: {
          approver_id?: string;
          comments?: string | null;
          created_at?: string | null;
          decided_at?: string | null;
          id?: string;
          stage_id?: string;
          status?: string;
          workflow_run_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_approvals_stage_id_fkey";
            columns: ["stage_id"];
            isOneToOne: false;
            referencedRelation: "workflow_stages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workflow_approvals_workflow_run_id_fkey";
            columns: ["workflow_run_id"];
            isOneToOne: false;
            referencedRelation: "workflow_runs";
            referencedColumns: ["id"];
          },
        ];
      };
      workflow_checklist_items: {
        Row: {
          checklist_id: string;
          completed_at: string | null;
          completed_by: string | null;
          created_at: string | null;
          description: string;
          id: string;
          is_completed: boolean | null;
        };
        Insert: {
          checklist_id: string;
          completed_at?: string | null;
          completed_by?: string | null;
          created_at?: string | null;
          description: string;
          id?: string;
          is_completed?: boolean | null;
        };
        Update: {
          checklist_id?: string;
          completed_at?: string | null;
          completed_by?: string | null;
          created_at?: string | null;
          description?: string;
          id?: string;
          is_completed?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_checklist_items_checklist_id_fkey";
            columns: ["checklist_id"];
            isOneToOne: false;
            referencedRelation: "workflow_checklists";
            referencedColumns: ["id"];
          },
        ];
      };
      workflow_checklists: {
        Row: {
          created_at: string | null;
          id: string;
          stage_id: string;
          title: string;
          workflow_run_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          stage_id: string;
          title: string;
          workflow_run_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          stage_id?: string;
          title?: string;
          workflow_run_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_checklists_stage_id_fkey";
            columns: ["stage_id"];
            isOneToOne: false;
            referencedRelation: "workflow_stages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workflow_checklists_workflow_run_id_fkey";
            columns: ["workflow_run_id"];
            isOneToOne: false;
            referencedRelation: "workflow_runs";
            referencedColumns: ["id"];
          },
        ];
      };
      workflow_comments: {
        Row: {
          content: string;
          created_at: string | null;
          id: string;
          user_id: string;
          workflow_run_id: string;
        };
        Insert: {
          content: string;
          created_at?: string | null;
          id?: string;
          user_id: string;
          workflow_run_id: string;
        };
        Update: {
          content?: string;
          created_at?: string | null;
          id?: string;
          user_id?: string;
          workflow_run_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_comments_workflow_run_id_fkey";
            columns: ["workflow_run_id"];
            isOneToOne: false;
            referencedRelation: "workflow_runs";
            referencedColumns: ["id"];
          },
        ];
      };
      workflow_runs: {
        Row: {
          company_id: string;
          contract_id: string | null;
          created_at: string | null;
          current_stage_id: string | null;
          due_date: string | null;
          id: string;
          metadata: Json | null;
          priority: string;
          process_id: string | null;
          responsible_id: string | null;
          status: string;
          updated_at: string | null;
        };
        Insert: {
          company_id: string;
          contract_id?: string | null;
          created_at?: string | null;
          current_stage_id?: string | null;
          due_date?: string | null;
          id?: string;
          metadata?: Json | null;
          priority?: string;
          process_id?: string | null;
          responsible_id?: string | null;
          status: string;
          updated_at?: string | null;
        };
        Update: {
          company_id?: string;
          contract_id?: string | null;
          created_at?: string | null;
          current_stage_id?: string | null;
          due_date?: string | null;
          id?: string;
          metadata?: Json | null;
          priority?: string;
          process_id?: string | null;
          responsible_id?: string | null;
          status?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_runs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workflow_runs_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workflow_runs_current_stage_id_fkey";
            columns: ["current_stage_id"];
            isOneToOne: false;
            referencedRelation: "workflow_stages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workflow_runs_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "processes";
            referencedColumns: ["id"];
          },
        ];
      };
      workflow_stages: {
        Row: {
          color: string | null;
          company_id: string;
          created_at: string | null;
          description: string | null;
          id: string;
          name: string;
          order_index: number;
          updated_at: string | null;
        };
        Insert: {
          color?: string | null;
          company_id: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          order_index: number;
          updated_at?: string | null;
        };
        Update: {
          color?: string | null;
          company_id?: string;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          order_index?: number;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "workflow_stages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      beta_usage_dashboard: {
        Row: {
          active_users: number | null;
          avg_response_time: number | null;
          company_id: string | null;
          error_count: number | null;
          module: string | null;
          total_actions: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_expired_signatures_check: {
        Row: {
          company_id: string | null;
          expires_at: string | null;
          id: string | null;
        };
        Insert: {
          company_id?: string | null;
          expires_at?: string | null;
          id?: string | null;
        };
        Update: {
          company_id?: string | null;
          expires_at?: string | null;
          id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "core_signatures_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      core_operational_health: {
        Row: {
          active_connections: number | null;
          component: string | null;
          recent_events: number | null;
        };
        Relationships: [];
      };
      core_public_signature_verify: {
        Row: {
          company_name: string | null;
          document_hash: string | null;
          document_name: string | null;
          signature_hash: string | null;
          signature_id: string | null;
          signed_at: string | null;
          signer_name: string | null;
          status: string | null;
        };
        Relationships: [];
      };
      finops_dashboard: {
        Row: {
          active_users: number | null;
          ai_cost: number | null;
          company_id: string | null;
          cost_per_user: number | null;
          messaging_cost: number | null;
          ocr_cost: number | null;
          signature_cost: number | null;
          total_cost: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "finops_usage_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_audit_logs: {
        Row: {
          confidence_score: number | null;
          conversation_id: string | null;
          created_at: string | null;
          message_id: string | null;
          response: string | null;
          sources_used: Json | null;
          user_name: string | null;
        };
        Relationships: [];
      };
      sofia_error_ranking: {
        Row: {
          company_id: string | null;
          created_at: string | null;
          error_reason: string | null;
          response_content: string | null;
        };
        Insert: {
          company_id?: string | null;
          created_at?: string | null;
          error_reason?: string | null;
          response_content?: string | null;
        };
        Update: {
          company_id?: string | null;
          created_at?: string | null;
          error_reason?: string | null;
          response_content?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_messages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_metrics_intelligence: {
        Row: {
          avg_confidence: number | null;
          avg_latency: number | null;
          company_id: string | null;
          feedback_negative: number | null;
          feedback_neutral: number | null;
          feedback_positive: number | null;
          total_queries: number | null;
          total_tokens: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_messages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sofia_theme_ranking: {
        Row: {
          company_id: string | null;
          frequency: number | null;
          theme: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_messages_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      subscription_usage_stats: {
        Row: {
          company_id: string | null;
          current_ai_queries: number | null;
          current_users: number | null;
          max_ai_queries: number | null;
          max_users: number | null;
          plan_name: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      assign_permissions_to_role: {
        Args: {
          permission_patterns: string[];
          role_name: string;
          target_company_id: string;
        };
        Returns: undefined;
      };
      check_rls_enabled: { Args: { table_name: string }; Returns: boolean };
      check_subscription_active: {
        Args: { p_company_id: string };
        Returns: boolean;
      };
      check_usage_limits: {
        Args: { p_company_id: string; p_increment?: number; p_metric: string };
        Returns: boolean;
      };
      core_get_document_evidence_chain: {
        Args: { p_vault_id: string };
        Returns: Json;
      };
      current_user_company_id: { Args: never; Returns: string };
      get_auth_company_id: { Args: never; Returns: string };
      get_bi_client_growth: {
        Args: { p_end_date: string; p_start_date: string };
        Returns: {
          month_year: string;
          new_clients: number;
        }[];
      };
      get_bi_executive_summary: {
        Args: { p_end_date: string; p_start_date: string };
        Returns: {
          active_clients: number;
          avg_resolution_days: number;
          conversion_rate: number;
          new_clients: number;
          pending_revenue: number;
          total_revenue: number;
        }[];
      };
      get_bi_financial_evolution: {
        Args: { p_end_date: string; p_start_date: string };
        Returns: {
          expense: number;
          month_year: string;
          revenue: number;
        }[];
      };
      get_bi_processes_distribution: {
        Args: { p_type: string };
        Returns: {
          label: string;
          value: number;
        }[];
      };
      get_bi_productivity_stats: {
        Args: { p_end_date: string; p_start_date: string };
        Returns: {
          lawyer_name: string;
          tasks_completed: number;
          tasks_pending: number;
        }[];
      };
      get_bi_revenue_breakdown: {
        Args: { p_type: string };
        Returns: {
          label: string;
          value: number;
        }[];
      };
      get_contextual_memories: {
        Args: {
          p_client_id?: string;
          p_company_id: string;
          p_limit?: number;
          p_process_id?: string;
          p_user_id: string;
        };
        Returns: {
          access_count: number | null;
          category: string;
          client_id: string | null;
          company_id: string;
          content: string;
          contract_id: string | null;
          created_at: string | null;
          document_id: string | null;
          expires_at: string | null;
          id: string;
          last_accessed_at: string | null;
          metadata: Json | null;
          process_id: string | null;
          relevance_score: number | null;
          scope: string;
          updated_at: string | null;
          user_id: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "ai_memories";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      get_lawyer_workload_summary: {
        Args: never;
        Returns: {
          active_processes: number;
          lawyer_id: string;
          lawyer_name: string;
          overdue_tasks: number;
          pending_tasks: number;
        }[];
      };
      get_sofia_system_prompt: { Args: never; Returns: string };
      get_user_company_id: { Args: never; Returns: string };
      is_active: { Args: { deleted_at: string }; Returns: boolean };
      is_chat_participant: {
        Args: { _room_id: string; _user_id: string };
        Returns: boolean;
      };
      is_company_admin: { Args: { _company_id: string }; Returns: boolean };
      is_company_staff: { Args: { _company_id: string }; Returns: boolean };
      is_platform_admin: { Args: never; Returns: boolean };
      is_super_admin: { Args: never; Returns: boolean };
      log_finops_usage: {
        Args: {
          p_entity_id?: string;
          p_entity_type?: string;
          p_metadata?: Json;
          p_provider: string;
          p_quantity: number;
          p_resource_type: string;
        };
        Returns: undefined;
      };
      match_ai_memory: {
        Args: {
          match_count: number;
          match_threshold: number;
          query_embedding: string;
        };
        Returns: {
          content: string;
          id: string;
          metadata: Json;
          similarity: number;
        }[];
      };
      match_jurisprudence:
        | {
            Args: {
              match_count: number;
              match_threshold: number;
              query_embedding: string;
            };
            Returns: {
              id: string;
              process_number: string;
              similarity: number;
              summary: string;
              tribunal: string;
            }[];
          }
        | {
            Args: {
              filter_tribunal?: string;
              match_count: number;
              match_threshold: number;
              query_embedding: string;
            };
            Returns: {
              content: string;
              id: string;
              number: string;
              similarity: number;
              source_link: string;
              tribunal: string;
            }[];
          };
      match_legal_articles: {
        Args: { target_article: string; target_law_name: string };
        Returns: {
          article: string | null;
          content: string;
          created_at: string | null;
          document_type: string;
          embedding: string | null;
          id: string;
          law_name: string;
          law_number: string | null;
          metadata: Json | null;
          source: string;
          title: string | null;
          updated_at: string | null;
        }[];
        SetofOptions: {
          from: "*";
          to: "legal_documents";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      match_legal_documents:
        | {
            Args: {
              match_count: number;
              match_threshold: number;
              p_company_id: string;
              query_embedding: string;
            };
            Returns: {
              category: string;
              content: string;
              id: string;
              similarity: number;
            }[];
          }
        | {
            Args: {
              match_count: number;
              match_threshold: number;
              query_embedding: string;
              query_text?: string;
            };
            Returns: {
              article: string;
              content: string;
              id: string;
              law_name: string;
              rank: number;
              similarity: number;
            }[];
          };
      match_legal_vectors: {
        Args: {
          match_count: number;
          match_threshold: number;
          query_embedding: string;
        };
        Returns: {
          content: string;
          id: string;
          metadata: Json;
          parent_id: string;
          similarity: number;
        }[];
      };
      search_legal_knowledge: {
        Args: {
          p_company_id: string;
          p_match_count: number;
          p_match_threshold: number;
          p_query_embedding: string;
        };
        Returns: {
          content: string;
          document_date: string;
          id: string;
          legal_basis: string;
          relevance: number;
          source_link: string;
          title: string;
          tribunal: string;
        }[];
      };
      seed_default_roles: {
        Args: { target_company_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
