import { GoogleIntegrationUnavailableError } from "./googleCalendarService";

const unavailable = async (): Promise<never> => {
  throw new GoogleIntegrationUnavailableError("Google Contacts");
};

export const googleContactsService = {
  listContacts: unavailable,
  getSyncSettings: unavailable,
  updateSyncSettings: unavailable,
  listDuplicates: unavailable,
  triggerSync: unavailable,
};
