import { apiRequest } from "@/services/api-client";

import {
  GoogleAuditResponseSchema,
  GoogleCalendarEventsResponseSchema,
  GoogleCalendarListResponseSchema,
  GoogleContactsResponseSchema,
  GoogleDriveFilesResponseSchema,
  GoogleDriveFileSchema,
  GoogleGmailMessageSchema,
  GoogleGmailThreadsResponseSchema,
  GoogleIntegrationStatusResponseSchema,
  GoogleMutationResponseSchema,
  GoogleOAuthCallbackResponseSchema,
  GoogleOAuthStartResponseSchema,
  GoogleSessionResponseSchema,
  GoogleScopesResponseSchema,
  GoogleSyncSettingsSchema,
} from "./google-contracts";

const GOOGLE_API_PREFIX = "/api/v1/integrations/google";

export const GOOGLE_API_ENDPOINTS = {
  authStart: "/api/v1/auth/google/start",
  authCallback: "/api/v1/auth/google/callback",
  authDisconnect: "/api/v1/auth/google/disconnect",
  authSession: "/api/v1/auth/session",
  authRefresh: "/api/v1/auth/refresh",
  status: `${GOOGLE_API_PREFIX}/status`,
  connect: `${GOOGLE_API_PREFIX}/connect`,
  disconnect: `${GOOGLE_API_PREFIX}/disconnect`,
  revoke: `${GOOGLE_API_PREFIX}/revoke`,
  scopes: `${GOOGLE_API_PREFIX}/scopes`,
  audit: `${GOOGLE_API_PREFIX}/audit`,
  calendarCalendars: `${GOOGLE_API_PREFIX}/calendar/calendars`,
  calendarEvents: `${GOOGLE_API_PREFIX}/calendar/events`,
  calendarSyncSettings: `${GOOGLE_API_PREFIX}/calendar/sync-settings`,
  calendarSync: `${GOOGLE_API_PREFIX}/calendar/sync`,
  gmailThreads: `${GOOGLE_API_PREFIX}/gmail/threads`,
  gmailMessages: `${GOOGLE_API_PREFIX}/gmail/messages`,
  gmailSend: `${GOOGLE_API_PREFIX}/gmail/send`,
  gmailSync: `${GOOGLE_API_PREFIX}/gmail/sync`,
  driveFiles: `${GOOGLE_API_PREFIX}/drive/files`,
  driveImport: `${GOOGLE_API_PREFIX}/drive/import`,
  driveSync: `${GOOGLE_API_PREFIX}/drive/sync`,
  contacts: `${GOOGLE_API_PREFIX}/contacts`,
  contactsImport: `${GOOGLE_API_PREFIX}/contacts/import`,
  contactsSync: `${GOOGLE_API_PREFIX}/contacts/sync`,
} as const;

const get = <T>(path: string, schema: Parameters<typeof apiRequest<T>>[1]["schema"]) =>
  apiRequest<T>(path, { method: "GET", schema });

const post = <T>(
  path: string,
  body: unknown,
  schema: Parameters<typeof apiRequest<T>>[1]["schema"],
) => apiRequest<T>(path, { method: "POST", body, schema });

const patch = <T>(
  path: string,
  body: unknown,
  schema: Parameters<typeof apiRequest<T>>[1]["schema"],
) => apiRequest<T>(path, { method: "PATCH", body, schema });

const del = <T>(path: string, schema: Parameters<typeof apiRequest<T>>[1]["schema"]) =>
  apiRequest<T>(path, { method: "DELETE", schema });

export const googleApiClient = {
  startOAuth: () => get(GOOGLE_API_ENDPOINTS.authStart, GoogleOAuthStartResponseSchema),
  completeOAuth: (code: string, state: string) =>
    get(
      `${GOOGLE_API_ENDPOINTS.authCallback}?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      GoogleOAuthCallbackResponseSchema,
    ),
  getSession: () => get(GOOGLE_API_ENDPOINTS.authSession, GoogleSessionResponseSchema),
  refreshSession: () =>
    post(GOOGLE_API_ENDPOINTS.authRefresh, undefined, GoogleSessionResponseSchema),
  disconnectAuth: () =>
    post(GOOGLE_API_ENDPOINTS.authDisconnect, undefined, GoogleMutationResponseSchema),
  getStatus: () => get(GOOGLE_API_ENDPOINTS.status, GoogleIntegrationStatusResponseSchema),
  connect: () => post(GOOGLE_API_ENDPOINTS.connect, undefined, GoogleMutationResponseSchema),
  disconnect: () => post(GOOGLE_API_ENDPOINTS.disconnect, undefined, GoogleMutationResponseSchema),
  revoke: () => post(GOOGLE_API_ENDPOINTS.revoke, undefined, GoogleMutationResponseSchema),
  getScopes: () => get(GOOGLE_API_ENDPOINTS.scopes, GoogleScopesResponseSchema),
  getAudit: () => get(GOOGLE_API_ENDPOINTS.audit, GoogleAuditResponseSchema),
  listCalendars: () =>
    get(GOOGLE_API_ENDPOINTS.calendarCalendars, GoogleCalendarListResponseSchema),
  listCalendarEvents: (calendarId: string, pageToken?: string) =>
    get(
      `${GOOGLE_API_ENDPOINTS.calendarEvents}?calendar_id=${encodeURIComponent(calendarId)}${pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : ""}`,
      GoogleCalendarEventsResponseSchema,
    ),
  createCalendarEvent: (body: unknown) =>
    post(GOOGLE_API_ENDPOINTS.calendarEvents, body, GoogleMutationResponseSchema),
  updateCalendarEvent: (id: string, body: unknown) =>
    patch(
      `${GOOGLE_API_ENDPOINTS.calendarEvents}/${encodeURIComponent(id)}`,
      body,
      GoogleMutationResponseSchema,
    ),
  deleteCalendarEvent: (id: string) =>
    del(
      `${GOOGLE_API_ENDPOINTS.calendarEvents}/${encodeURIComponent(id)}`,
      GoogleMutationResponseSchema,
    ),
  getCalendarSyncSettings: () =>
    get(GOOGLE_API_ENDPOINTS.calendarSyncSettings, GoogleSyncSettingsSchema),
  updateCalendarSyncSettings: (body: unknown) =>
    patch(GOOGLE_API_ENDPOINTS.calendarSyncSettings, body, GoogleSyncSettingsSchema),
  syncCalendar: () =>
    post(GOOGLE_API_ENDPOINTS.calendarSync, undefined, GoogleMutationResponseSchema),
  listGmailThreads: (query?: string, pageToken?: string) =>
    get(
      `${GOOGLE_API_ENDPOINTS.gmailThreads}?${new URLSearchParams({ ...(query ? { q: query } : {}), ...(pageToken ? { page_token: pageToken } : {}) })}`,
      GoogleGmailThreadsResponseSchema,
    ),
  getGmailMessage: (id: string) =>
    get(
      `${GOOGLE_API_ENDPOINTS.gmailMessages}/${encodeURIComponent(id)}`,
      GoogleGmailMessageSchema,
    ),
  sendGmail: (body: unknown) =>
    post(`${GOOGLE_API_ENDPOINTS.gmailSend}`, body, GoogleMutationResponseSchema),
  syncGmail: () => post(GOOGLE_API_ENDPOINTS.gmailSync, undefined, GoogleMutationResponseSchema),
  listDriveFiles: (query?: string, pageToken?: string) =>
    get(
      `${GOOGLE_API_ENDPOINTS.driveFiles}?${new URLSearchParams({ ...(query ? { q: query } : {}), ...(pageToken ? { page_token: pageToken } : {}) })}`,
      GoogleDriveFilesResponseSchema,
    ),
  getDriveFile: (id: string) =>
    get(`${GOOGLE_API_ENDPOINTS.driveFiles}/${encodeURIComponent(id)}`, GoogleDriveFileSchema),
  importDriveFile: (body: unknown) =>
    post(GOOGLE_API_ENDPOINTS.driveImport, body, GoogleMutationResponseSchema),
  syncDrive: () => post(GOOGLE_API_ENDPOINTS.driveSync, undefined, GoogleMutationResponseSchema),
  listContacts: (query?: string, pageToken?: string) =>
    get(
      `${GOOGLE_API_ENDPOINTS.contacts}?${new URLSearchParams({ ...(query ? { q: query } : {}), ...(pageToken ? { page_token: pageToken } : {}) })}`,
      GoogleContactsResponseSchema,
    ),
  importContact: (body: unknown) =>
    post(GOOGLE_API_ENDPOINTS.contactsImport, body, GoogleMutationResponseSchema),
  syncContacts: () =>
    post(GOOGLE_API_ENDPOINTS.contactsSync, undefined, GoogleMutationResponseSchema),
};
