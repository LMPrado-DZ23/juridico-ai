import { useMutation, useQuery } from "@tanstack/react-query";
import {
  type WhatsAppMessageFilters,
  type WhatsAppSendPayload,
  whatsappService,
} from "../services/whatsapp/whatsapp-service";

const FAIL_CLOSED_QUERY_OPTIONS = {
  retry: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;

export function useWhatsAppInstances() {
  return useQuery({
    ...FAIL_CLOSED_QUERY_OPTIONS,
    queryKey: ["whatsapp-instances"],
    queryFn: () => whatsappService.listInstances(),
  });
}

export function useWhatsAppMessages(filters?: WhatsAppMessageFilters) {
  return useQuery({
    ...FAIL_CLOSED_QUERY_OPTIONS,
    queryKey: ["whatsapp-messages", filters],
    queryFn: () => whatsappService.listMessages(filters),
  });
}

export function useWhatsAppTemplates() {
  return useQuery({
    ...FAIL_CLOSED_QUERY_OPTIONS,
    queryKey: ["whatsapp-templates"],
    queryFn: () => whatsappService.listTemplates(),
  });
}

export function useSendWhatsApp() {
  return useMutation({
    mutationFn: (payload: WhatsAppSendPayload) => whatsappService.sendMessage(payload),
    retry: false,
  });
}
