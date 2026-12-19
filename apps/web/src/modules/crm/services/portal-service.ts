import { apiRequest } from "@/services/api-client";
import {
  PORTAL_PROCESS_PAGE_SIZE,
  PortalProcessListSchema,
  PortalSummarySchema,
  type PortalProcessList,
  type PortalSummary,
} from "../contracts/portal";

export type PortalProcessPageRequest = {
  limit?: number;
  offset?: number;
};

export const portalService = {
  getSummary(): Promise<PortalSummary> {
    return apiRequest("/api/v1/portal/resumo", {
      method: "GET",
      schema: PortalSummarySchema,
    });
  },

  getProcesses({
    limit = PORTAL_PROCESS_PAGE_SIZE,
    offset = 0,
  }: PortalProcessPageRequest = {}): Promise<PortalProcessList> {
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });

    return apiRequest(`/api/v1/portal/processos?${query.toString()}`, {
      method: "GET",
      schema: PortalProcessListSchema,
    });
  },
};
