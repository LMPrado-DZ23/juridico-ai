import { ApiClientError } from "@/services/api-client";
import type {
  ProcessSource,
  ProcessSyncLog,
  ProcessUpdate,
  StartProcessSyncParams,
} from "../types/sync";

const SYNC_CONTRACT_UNAVAILABLE_MESSAGE =
  "A sincronização de processos aguarda contrato FastAPI tenant-scoped verificado. Nenhuma consulta legada foi executada.";

function syncContractUnavailable(): never {
  throw new ApiClientError("unavailable", SYNC_CONTRACT_UNAVAILABLE_MESSAGE, undefined, undefined, {
    feature: "process-sync",
    reason: "fastapi-contract-missing",
  });
}

export const processSyncService = {
  async getSources(companyId: string): Promise<ProcessSource[]> {
    void companyId;
    return syncContractUnavailable();
  },

  async getRecentUpdates(processId: string): Promise<ProcessUpdate[]> {
    void processId;
    return syncContractUnavailable();
  },

  async startSync(params: StartProcessSyncParams): Promise<ProcessSyncLog> {
    void params;
    return syncContractUnavailable();
  },

  async markUpdateAsProcessed(updateId: string, userId: string): Promise<ProcessUpdate> {
    void updateId;
    void userId;
    return syncContractUnavailable();
  },
};
