import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { signatureService } from "../services/signatures/signature-service";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useSignatures(filters?: { contractId?: string; documentId?: string }) {
  return useQuery({
    queryKey: ['signatures', filters],
    queryFn: async () => {
      if (filters?.contractId) {
        const { data, error } = await supabase
          .from('contract_signatures')
          .select('*')
          .eq('contract_id', filters.contractId)
          .is('deleted_at', null)
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
      }
      let query = supabase.from('document_signatures').select('*');
      if (filters?.documentId) query = query.eq('document_id', filters.documentId);
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });
}

export function useSendForSignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { contractId?: string; documentId?: string; signers: Array<{ name: string; email: string }> }) => 
      signatureService.sendForSignature(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['signatures'] });
      toast.success("Documento enviado para assinatura");
    },
    onError: (err: any) => {
      toast.error("Erro ao enviar para assinatura", { description: err.message });
    }
  });
}

export function useUpdateSignatureStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => signatureService.updateStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['signatures'] });
    }
  });
}
