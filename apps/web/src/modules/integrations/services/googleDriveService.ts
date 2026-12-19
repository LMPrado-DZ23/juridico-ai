import { GoogleIntegrationUnavailableError } from "./googleCalendarService";

const unavailable = async (): Promise<never> => {
  throw new GoogleIntegrationUnavailableError("Google Drive");
};

export const googleDriveService = {
  listFiles: unavailable,
  getSyncSettings: unavailable,
  updateSyncSettings: unavailable,
  createFolderStructure: unavailable,
};
