import { z } from "zod";

import { GOOGLE_INTEGRATION_STATUSES } from "./google-status";

const UtcDateSchema = z.string().datetime().nullable();
const GoogleIdSchema = z.string().min(1).max(512);

export const GoogleIntegrationStatusSchema = z.enum(GOOGLE_INTEGRATION_STATUSES);

export const GoogleScopeSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  granted: z.boolean(),
  required: z.boolean(),
});

export const GoogleAuditEventSchema = z.object({
  id: GoogleIdSchema,
  occurred_at: z.string().datetime(),
  action: z.string().min(1),
  status: z.string().min(1),
  detail: z.string().min(1),
});

export const GoogleIntegrationStatusResponseSchema = z.object({
  status: GoogleIntegrationStatusSchema,
  account_email: z.string().email().nullable(),
  connected_at: UtcDateSchema,
  last_sync_at: UtcDateSchema,
  expires_at: UtcDateSchema,
  revoked_at: UtcDateSchema,
  granted_scopes: z.array(z.string().min(1)),
  missing_scopes: z.array(z.string().min(1)),
  tenant_source: z.literal("IDENTIDADE_AUTENTICADA"),
  message: z.string().min(1).nullable(),
});

export const GoogleOAuthStartResponseSchema = z.object({
  authorization_url: z.string().url(),
  state: z.string().min(16).max(512),
});

export const GoogleOAuthCallbackResponseSchema = z.object({
  status: GoogleIntegrationStatusSchema,
  redirect_to: z.string().startsWith("/"),
});

export const GoogleSessionResponseSchema = z.object({
  authenticated: z.boolean(),
  status: z.enum(["active", "expired", "revoked"]),
  user_id: z.string().uuid().nullable(),
});

export const GoogleScopesResponseSchema = z.object({
  scopes: z.array(GoogleScopeSchema),
});

export const GoogleAuditResponseSchema = z.object({
  events: z.array(GoogleAuditEventSchema),
});

export const GoogleSyncSettingsSchema = z.object({
  enabled: z.boolean(),
  interval_minutes: z.number().int().positive().max(1440),
  last_sync_at: UtcDateSchema,
  next_sync_at: UtcDateSchema,
});

export const GoogleCalendarSchema = z.object({
  id: GoogleIdSchema,
  name: z.string().min(1),
  description: z.string().nullable(),
  time_zone: z.string().min(1),
  primary: z.boolean(),
  writable: z.boolean(),
});

export const GoogleCalendarListResponseSchema = z.object({
  calendars: z.array(GoogleCalendarSchema),
});

export const GoogleCalendarEventSchema = z.object({
  id: GoogleIdSchema,
  calendar_id: GoogleIdSchema,
  summary: z.string().min(1),
  description: z.string().nullable(),
  starts_at: z.string().datetime(),
  ends_at: z.string().datetime(),
  status: z.enum(["confirmed", "tentative", "cancelled"]),
  source_case_id: z.string().uuid().nullable(),
});

export const GoogleCalendarEventsResponseSchema = z.object({
  events: z.array(GoogleCalendarEventSchema),
  next_page_token: z.string().nullable(),
});

export const GoogleGmailThreadSchema = z.object({
  id: GoogleIdSchema,
  subject: z.string().min(1),
  snippet: z.string(),
  message_count: z.number().int().nonnegative(),
  latest_at: z.string().datetime(),
});

export const GoogleGmailThreadsResponseSchema = z.object({
  threads: z.array(GoogleGmailThreadSchema),
  next_page_token: z.string().nullable(),
});

export const GoogleGmailMessageSchema = z.object({
  id: GoogleIdSchema,
  thread_id: GoogleIdSchema,
  subject: z.string().min(1),
  from: z.string().min(1),
  to: z.array(z.string().min(1)),
  sent_at: z.string().datetime(),
  body_text: z.string(),
  attachments: z.array(
    z.object({ name: z.string().min(1), size_bytes: z.number().int().nonnegative() }),
  ),
});

export const GoogleDriveFileSchema = z.object({
  id: GoogleIdSchema,
  name: z.string().min(1),
  mime_type: z.string().min(1),
  size_bytes: z.number().int().nonnegative().nullable(),
  modified_at: z.string().datetime(),
  web_view_url: z.string().url().nullable(),
  importable: z.boolean(),
});

export const GoogleDriveFilesResponseSchema = z.object({
  files: z.array(GoogleDriveFileSchema),
  next_page_token: z.string().nullable(),
});

export const GoogleContactSchema = z.object({
  id: GoogleIdSchema,
  display_name: z.string().min(1),
  emails: z.array(z.string().email()),
  phones: z.array(z.string()),
  duplicate: z.boolean(),
});

export const GoogleContactsResponseSchema = z.object({
  contacts: z.array(GoogleContactSchema),
  next_page_token: z.string().nullable(),
});

export const GoogleMutationResponseSchema = z.object({
  accepted: z.boolean(),
  operation_id: z.string().uuid(),
  status: GoogleIntegrationStatusSchema,
  message: z.string().min(1),
});

export type GoogleIntegrationStatusResponse = z.infer<typeof GoogleIntegrationStatusResponseSchema>;
export type GoogleOAuthStartResponse = z.infer<typeof GoogleOAuthStartResponseSchema>;
export type GoogleOAuthCallbackResponse = z.infer<typeof GoogleOAuthCallbackResponseSchema>;
export type GoogleSessionResponse = z.infer<typeof GoogleSessionResponseSchema>;
export type GoogleScopesResponse = z.infer<typeof GoogleScopesResponseSchema>;
export type GoogleAuditResponse = z.infer<typeof GoogleAuditResponseSchema>;
export type GoogleSyncSettings = z.infer<typeof GoogleSyncSettingsSchema>;
export type GoogleCalendar = z.infer<typeof GoogleCalendarSchema>;
export type GoogleCalendarEvent = z.infer<typeof GoogleCalendarEventSchema>;
export type GoogleGmailThread = z.infer<typeof GoogleGmailThreadSchema>;
export type GoogleGmailMessage = z.infer<typeof GoogleGmailMessageSchema>;
export type GoogleDriveFile = z.infer<typeof GoogleDriveFileSchema>;
export type GoogleContact = z.infer<typeof GoogleContactSchema>;
export type GoogleMutationResponse = z.infer<typeof GoogleMutationResponseSchema>;
