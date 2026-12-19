import { googleApiClient } from "./google-api-client";

export const googleDrive = {
  listFiles: googleApiClient.listDriveFiles,
  getFile: googleApiClient.getDriveFile,
  importFile: googleApiClient.importDriveFile,
  sync: googleApiClient.syncDrive,
};
