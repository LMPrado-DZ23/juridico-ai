import { apiRequest } from "@/services/api-client";
import {
  PortalProcessListSchema,
  PortalSummarySchema,
  type PortalProcessList,
  type PortalSummary,
} from "../contracts/portal";

export const portalService = {
  getSummary(): Promise<PortalSummary> {
    return apiRequest("/api/v1/portal/resumo", {
      method: "GET",
      schema: PortalSummarySchema,
    });
  },

  getProcesses(): Promise<PortalProcessList> {
    return apiRequest("/api/v1/portal/processos", {
      method: "GET",
      schema: PortalProcessListSchema,
    });
  },
};
