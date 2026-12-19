export const GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE =
  "A integração Google Calendar está indisponível até existir um contrato OAuth tenant-scoped autorizado.";

export class GoogleIntegrationUnavailableError extends Error {
  constructor(integration = "Google Calendar") {
    super(`[${integration}] ${GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE}`);
    this.name = "GoogleIntegrationUnavailableError";
  }
}

const unavailable = async (): Promise<never> => {
  throw new GoogleIntegrationUnavailableError();
};

export const googleCalendarService = {
  listEvents: unavailable,
  getSyncSettings: unavailable,
  updateSyncSettings: unavailable,
  triggerSync: unavailable,
};
