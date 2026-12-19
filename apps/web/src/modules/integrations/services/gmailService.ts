import { GoogleIntegrationUnavailableError } from "./googleCalendarService";

const unavailable = async (): Promise<never> => {
  throw new GoogleIntegrationUnavailableError("Gmail");
};

export const gmailService = {
  listEmails: unavailable,
  getSyncSettings: unavailable,
  updateSyncSettings: unavailable,
  triggerSync: unavailable,
  listMessages: unavailable,
};
