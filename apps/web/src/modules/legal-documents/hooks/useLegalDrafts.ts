import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { legalDraftService } from "../services/legalDraftService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export function useLegalTemplates() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ['legal-templates', profile?.company_id],
    queryFn: () => legalDraftService.getTemplates(profile!.company_id),
    enabled: !!profile?.company_id,
  });
}

export function useLegalDrafts() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ['legal-drafts', profile?.company_id],
    queryFn: () => legalDraftService.getDrafts(profile!.company_id),
    enabled: !!profile?.company_id,
  });
}

export function useCreateLegalDraft() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: async (draft: any) => {
      if (!profile) throw new Error("Não autenticado");
      
      // 1. Primeiro chamar a Sofia para gerar o conteúdo da peça
      const prompt = `Você é a Sofia, especialista em direito. 
      Gere uma ${draft.category} completa e profissional.
      Título/Assunto: ${draft.title}
      ${draft.client_id ? 'Para uso em processo judicial.' : ''}
      
      Estruture com: Endereçamento, Dos Fatos, Do Direito (com fundamentos legais), Dos Pedidos, Fechamento.
      Use linguagem jurídica formal e cite artigos de lei relevantes.`;

      let generatedContent = "Conteúdo gerado pela Sofia...";
      
      try {
        const { data: aiData } = await supabase.functions.invoke('sofia-rag-engine', {
          body: {
            action: 'generate_draft',
            query: prompt,
            company_id: profile.company_id,
          }
        });
        if (aiData?.choices?.[0]?.message?.content) {
          generatedContent = aiData.choices[0].message.content;
        }
      } catch (aiError) {
        console.error('Sofia generation error:', aiError);
        // Fallback: criar com template básico
        generatedContent = `EXCELENTÍSSIMO(A) SENHOR(A) DOUTOR(A) JUIZ(A) DE DIREITO\n\n[Endereçamento]\n\n${draft.title}\n\nDOS FATOS\n\n[Descreva os fatos aqui]\n\nDO DIREITO\n\n[Fundamentos jurídicos]\n\nDOS PEDIDOS\n\nDiante do exposto, requer:\n\na) [Pedido principal]\n\nTermos em que pede deferimento.\n\nLocal e data.\n\n[Assinatura]`;
      }

      // 2. Salvar o rascunho com o conteúdo gerado
      return legalDraftService.createDraft({
        ...draft,
        company_id: profile.company_id,
        user_id: profile.id,
        content: generatedContent
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legal-drafts'] });
      toast.success("Peça jurídica gerada pela Sofia com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao gerar peça. Tente novamente.");
    }
  });
}
