import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { whatsappService } from "../services/whatsapp/whatsapp-service";
import { toast } from "sonner";

export function useWhatsAppInstances() {
  return useQuery({
    queryKey: ['whatsapp-instances'],
    queryFn: () => whatsappService.listInstances(),
  });
}

export function useWhatsAppMessages(filters?: { client_id?: string; process_id?: string; contract_id?: string }) {
  return useQuery({
    queryKey: ['whatsapp-messages', filters],
    queryFn: () => whatsappService.listMessages(filters),
  });
}

export function useWhatsAppTemplates() {
  return useQuery({
    queryKey: ['whatsapp-templates'],
    queryFn: () => whatsappService.listTemplates(),
  });
}

export function useSendWhatsApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => whatsappService.sendMessage(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp-messages'] });
      toast.success("Mensagem enviada com sucesso");
    },
    onError: (err: any) => {
      toast.error("Erro ao enviar mensagem", { description: err.message });
    }
  });
}
