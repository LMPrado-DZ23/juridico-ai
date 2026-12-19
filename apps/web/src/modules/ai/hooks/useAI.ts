import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { aiService } from "../services/aiService";
import { telemetryService } from "@/services/telemetry-service";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

type AIMessageMetadata = {
  provider?: string;
  latency_ms?: number;
  [key: string]: Json | undefined;
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

export function useAIConversations() {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["ai-conversations", profile?.id],
    queryFn: () => {
      if (!profile?.id) return [];
      return aiService.getConversations(profile.id);
    },
    enabled: !!profile?.id,
  });
}

export function useAIMessages(conversationId?: string) {
  return useQuery({
    queryKey: ["ai-messages", conversationId],
    queryFn: () => {
      if (!conversationId) return [];
      return aiService.getMessages(conversationId);
    },
    enabled: !!conversationId,
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: (data: { title: string; folder_id?: string; system_prompt?: string }) => {
      if (!profile?.id || !profile?.company_id) throw new Error("Não autenticado");
      return aiService.createConversation({
        ...data,
        user_id: profile.id,
        company_id: profile.company_id,
        model_provider: "local",
        model_name: "sofia-core-v1",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-conversations"] });
    },
    onError: (error: unknown) => {
      toast.error("Erro ao criar conversa", { description: errorMessage(error) });
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      conversation_id: string;
      content: string;
      role: string;
      confidence_score?: number;
      metadata?: AIMessageMetadata;
    }) => {
      if (!profile?.company_id) throw new Error("Não autenticado");

      const result = await aiService.saveMessage({
        ...data,
        company_id: profile.company_id,
      });

      // Log FinOps usage for AI
      telemetryService.logFinOps({
        provider: data.metadata?.provider || "openai",
        resource_type: "token_usage",
        quantity: Math.ceil(data.content.length / 4),
        metadata: { conversation_id: data.conversation_id, latency_ms: data.metadata?.latency_ms },
      });

      // Log telemetry for Sofia
      if (data.role === "user") {
        telemetryService.logActivity({
          module: "AI",
          action: "send_message",
          metadata: { conversation_id: data.conversation_id },
        });
      } else {
        // Sofia performance log
        telemetryService.logActivity({
          module: "AI",
          action: "assistant_response",
          status: "success",
          metadata: {
            conversation_id: data.conversation_id,
            confidence: data.confidence_score,
            latency: data.metadata?.latency_ms,
          },
        });
      }

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["ai-messages", variables.conversation_id] });
      queryClient.invalidateQueries({ queryKey: ["ai-conversations"] });
    },
    onError: (error: unknown) => {
      toast.error("Erro ao enviar mensagem", { description: errorMessage(error) });
    },
  });
}

export function useAIFolders() {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["ai-folders", profile?.id],
    queryFn: () => {
      if (!profile?.id) return [];
      return aiService.getFolders(profile.id);
    },
    enabled: !!profile?.id,
  });
}

export function useContextualMemories(params: { client_id?: string; process_id?: string }) {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["ai-memories", profile?.id, params],
    queryFn: () => {
      if (!profile?.id || !profile?.company_id) return [];
      return aiService.getContextualMemories({
        company_id: profile.company_id,
        user_id: profile.id,
        ...params,
      });
    },
    enabled: !!profile?.id && !!profile?.company_id,
  });
}

export function useUpdateMessageFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { messageId: string; status: string; comment?: string }) => {
      return aiService.updateMessageFeedback(data.messageId, {
        status: data.status,
        comment: data.comment,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-messages"] });
    },
  });
}

export function useSaveMemory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof aiService.saveMemory>[0]) => {
      return aiService.saveMemory(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-memories"] });
    },
  });
}
