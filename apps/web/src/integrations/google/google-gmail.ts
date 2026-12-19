import { googleApiClient } from "./google-api-client";

export const googleGmail = {
  listThreads: googleApiClient.listGmailThreads,
  getMessage: googleApiClient.getGmailMessage,
  send: googleApiClient.sendGmail,
  sync: googleApiClient.syncGmail,
};
