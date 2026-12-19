import { googleApiClient } from "./google-api-client";

export const googleContacts = {
  list: googleApiClient.listContacts,
  import: googleApiClient.importContact,
  sync: googleApiClient.syncContacts,
};
