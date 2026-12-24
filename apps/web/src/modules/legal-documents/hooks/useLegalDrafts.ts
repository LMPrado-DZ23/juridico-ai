import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import {
  legalDraftService,
  prepareCreateDraft,
  prepareUpdateDraft,
  type CreateDraftInput,
} from "../services/legalDraftService";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

export function useLegalTemplates() {
  const { user, profile, loading } = useAuth();
  return useQuery({
    queryKey: ["legal-templates", user?.id, profile?.company_id],
    enabled: !loading && !!user?.id && !!profile?.company_id,
    queryFn: () => legalDraftService.getTemplates(),
  });
}

export function useLegalDrafts() {
  const { user, profile, loading } = useAuth();
  return useQuery({
    queryKey: ["legal-drafts", user?.id, profile?.company_id],
    enabled: !loading && !!user?.id && !!profile?.company_id,
    queryFn: () => legalDraftService.getDrafts(),
  });
}

// O consumidor deve remontar o hook ao trocar de minuta ou identidade autenticada.
export function useUpdateLegalDraft(draftId: string) {
  const pending = useRef<ReturnType<typeof prepareUpdateDraft> | null>(null);
  const sending = useRef(false);

  async function save(content: string) {
    if (sending.current) throw new Error("Salvamento em andamento.");
    if (
      pending.current &&
      (pending.current.id !== draftId || pending.current.input.content !== content)
    ) {
      throw new Error("Confirme a operação anterior antes de alterar o texto.");
    }
    const operation = pending.current ?? prepareUpdateDraft(draftId, { content });
    pending.current = operation;
    sending.current = true;
    try {
      const result = await legalDraftService.updateDraft(operation);
      pending.current = null;
      return result;
    } finally {
      sending.current = false;
    }
  }

  async function retryPending() {
    const operation = pending.current;
    if (!operation || operation.id !== draftId) throw new Error("Nenhuma operação pendente.");
    return save(operation.input.content ?? "");
  }

  // Só chamar após o usuário aceitar o risco de uma resposta anterior incerta.
  function abandonPending() {
    if (sending.current) return false;
    pending.current = null;
    return true;
  }

  return { save, retryPending, abandonPending };
}

export function useCreateLegalDraft() {
  const queryClient = useQueryClient();
  const pending = useRef<ReturnType<typeof prepareCreateDraft> | null>(null);
  const sending = useRef(false);
  const mutation = useMutation({
    mutationFn: async (operation: ReturnType<typeof prepareCreateDraft>) => {
      return legalDraftService.createDraft(operation);
    },
    onSuccess: () => {
      pending.current = null;
      queryClient.invalidateQueries({ queryKey: ["legal-drafts"] });
      toast.success("Solicitação de minuta enviada ao serviço autorizado.");
    },
    onError: () => {
      toast.error("Não foi possível confirmar a solicitação. Tente novamente a mesma operação.");
    },
    onSettled: () => {
      sending.current = false;
    },
  });

  function retryPending() {
    if (!pending.current || sending.current) return false;
    sending.current = true;
    mutation.mutate(pending.current);
    return true;
  }

  function submitDraft(input: CreateDraftInput) {
    if (pending.current || sending.current) return false;
    pending.current = prepareCreateDraft(input);
    return retryPending();
  }

  // Abandonar uma resposta incerta pode permitir duplicidade; a interface deve avisar antes.
  function abandonPending() {
    if (sending.current) return false;
    pending.current = null;
    mutation.reset();
    return true;
  }

  return {
    submitDraft,
    retryPending,
    abandonPending,
    isPending: mutation.isPending,
    isError: mutation.isError,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    data: mutation.data,
  };
}
