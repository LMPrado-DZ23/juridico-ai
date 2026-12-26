import { googleApiClient } from "./google-api-client";

export const googleCalendar = {
  listCalendars: googleApiClient.listCalendars,
  listEvents: googleApiClient.listCalendarEvents,
  createEvent: googleApiClient.createCalendarEvent,
  updateEvent: googleApiClient.updateCalendarEvent,
  deleteEvent: googleApiClient.deleteCalendarEvent,
  getSyncSettings: googleApiClient.getCalendarSyncSettings,
  updateSyncSettings: googleApiClient.updateCalendarSyncSettings,
  sync: googleApiClient.syncCalendar,
};
