import type { ApprovalQueue, AuditTrail, CaseSummary } from '../domain/types';

export class BackendUnavailableError extends Error {
  readonly code = 'BACKEND_UNAVAILABLE';

  constructor() {
    super('O servidor do piloto ainda não está disponível. Nenhuma ação foi executada.');
    this.name = 'BackendUnavailableError';
  }
}

/** Contrato da API. Implementação real será ligada quando o backend FastAPI verificado existir. */
export type MobileApi = {
  getApprovalQueue(): Promise<ApprovalQueue>;
  getCaseSummary(caseId: string): Promise<CaseSummary>;
  getAuditTrail(caseId: string): Promise<AuditTrail>;
  approveVersion(versionHash: string, mfaEventId: string): Promise<never>;
};

export const api: MobileApi = {
  async getApprovalQueue() { throw new BackendUnavailableError(); },
  async getCaseSummary(_caseId: string) { throw new BackendUnavailableError(); },
  async getAuditTrail(_caseId: string) { throw new BackendUnavailableError(); },
  async approveVersion(_versionHash: string, _mfaEventId: string): Promise<never> {
    throw new BackendUnavailableError();
  },
};
