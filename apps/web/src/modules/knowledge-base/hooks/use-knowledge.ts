import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { knowledgeService } from "../services/knowledge-service";
import { KnowledgeFilters, KnowledgeUploadData } from "../types";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export function useKnowledgeDocuments(filters: KnowledgeFilters = {}) {
  return useQuery({
    queryKey: ["knowledge-documents", filters],
    queryFn: () => knowledgeService.listDocuments(filters),
  });
}

export function useCreateKnowledgeDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: KnowledgeUploadData) => knowledgeService.uploadDocument(data),
    onSuccess: (result) => {
      // Disparar indexação em background
      supabase.functions
        .invoke("process-knowledge-document", {
          body: { document_id: result.id },
        })
        .then(() => {
          // Invalidar query para atualizar status na tela
          queryClient.invalidateQueries({ queryKey: ["knowledge-documents"] });
        })
        .catch(console.error);

      queryClient.invalidateQueries({ queryKey: ["knowledge-documents"] });
      toast.success(
        "Documento enviado! A Sofia está processando e aprenderá com ele em instantes.",
      );
    },
    onError: (error: unknown) => {
      toast.error("Erro ao adicionar documento", {
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });
}
