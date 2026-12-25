import { useQuery, useMutation } from "@tanstack/react-query";
import { whatsappService } from "../services/whatsapp/whatsapp-service";
import { toast } from "sonner";

export function useWhatsAppInstances() {
  return useQuery({
    queryKey: ["whatsapp-instances"],
    queryFn: () => whatsappService.listInstances(),
  });
}

export function useWhatsAppMessages(filters?: {
  client_id?: string;
  process_id?: string;
  contract_id?: string;
}) {
  return useQuery({
    queryKey: ["whatsapp-messages", filters],
    queryFn: () => whatsappService.listMessages(filters),
  });
}

export function useWhatsAppTemplates() {
  return useQuery({
    queryKey: ["whatsapp-templates"],
    queryFn: () => whatsappService.listTemplates(),
  });
}

export function useSendWhatsApp() {
  return useMutation({
    mutationFn: (payload: Parameters<typeof whatsappService.sendMessage>[0]) =>
      whatsappService.sendMessage(payload),
    onError: (err: Error) => {
      toast.error("Envio indisponível", { description: err.message });
    },
  });
}
