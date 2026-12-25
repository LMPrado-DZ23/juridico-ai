import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { legalDraftService } from "../services/legalDraftService";
import { toast } from "sonner";

type NewDraftInput = {
  title: string;
  category: string;
  template_id?: string;
  client_id?: string;
  process_id?: string;
};

export function useLegalTemplates() {
  return useQuery({
    queryKey: ["legal-templates"],
    queryFn: () => legalDraftService.getTemplates(),
  });
}

export function useLegalDrafts() {
  return useQuery({
    queryKey: ["legal-drafts"],
    queryFn: () => legalDraftService.getDrafts(),
  });
}

export function useCreateLegalDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (draft: NewDraftInput) => {
      return legalDraftService.createDraft(draft);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["legal-drafts"] });
      toast.success("Solicitação de minuta enviada ao serviço autorizado.");
    },
    onError: () => {
      toast.error("Erro ao gerar peça. Tente novamente.");
    },
  });
}
