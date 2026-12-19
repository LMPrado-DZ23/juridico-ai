export const WHATSAPP_UNAVAILABLE_MESSAGE =
  "WhatsApp indisponível: a integração ainda não possui contrato operacional autorizado neste ambiente.";

export class WhatsAppUnavailableError extends Error {
  constructor() {
    super(WHATSAPP_UNAVAILABLE_MESSAGE);
    this.name = "WhatsAppUnavailableError";
  }
}

type WhatsAppFilters = { client_id?: string; process_id?: string; contract_id?: string };
type SendWhatsAppPayload = {
  instanceId: string;
  toNumber: string;
  content: string;
  type?: string;
  metadata?: Record<string, unknown>;
};

const unavailable = async (): Promise<never> => {
  throw new WhatsAppUnavailableError();
};

export const whatsappService = {
  listInstances: unavailable,

  listMessages: (_filters: WhatsAppFilters = {}) => unavailable(),

  listTemplates: unavailable,

  sendMessage: (_payload: SendWhatsAppPayload) => unavailable(),
};
