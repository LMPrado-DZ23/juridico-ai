export const WHATSAPP_UNAVAILABLE_MESSAGE =
  "A Central WhatsApp está temporariamente indisponível: o contrato tenant-scoped de comunicação ainda não foi disponibilizado.";

export class WhatsAppUnavailableError extends Error {
  readonly type = "unavailable" as const;

  constructor() {
    super(WHATSAPP_UNAVAILABLE_MESSAGE);
    this.name = "WhatsAppUnavailableError";
  }
}

export type WhatsAppInstanceStatus = "connected" | "disconnected" | "error" | "unavailable";

export interface WhatsAppInstance {
  id: string;
  name: string;
  provider: string;
  status: WhatsAppInstanceStatus;
}

export interface WhatsAppMessage {
  id: string;
  direction: "inbound" | "outbound";
  from_number: string;
  to_number: string;
  content: string;
  status: string;
  created_at: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  content: string;
}

export interface WhatsAppMessageFilters {
  client_id?: string;
  process_id?: string;
  contract_id?: string;
}

export interface WhatsAppSendPayload {
  instanceId: string;
  toNumber: string;
  content: string;
  type?: string;
  metadata?: Record<string, unknown>;
}

function unavailable<T>(): Promise<T> {
  return Promise.reject(new WhatsAppUnavailableError());
}

export const whatsappService = {
  listInstances(): Promise<WhatsAppInstance[]> {
    return unavailable();
  },

  listMessages(_filters: WhatsAppMessageFilters = {}): Promise<WhatsAppMessage[]> {
    return unavailable();
  },

  listTemplates(): Promise<WhatsAppTemplate[]> {
    return unavailable();
  },

  sendMessage(_payload: WhatsAppSendPayload): Promise<never> {
    return unavailable();
  },
};
