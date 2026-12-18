import type {
  ApprovalDecision,
  ApprovalQueue,
  AuditTrail,
  CaseSummary,
  CitationPage,
  Session,
} from '../domain/types';

export type SignInInput = {
  email: string;
  password: string;
  mfaCode?: string;
};

export type ApprovalDecisionInput = {
  caseId: string;
  versionHash: string;
  decision: ApprovalDecision;
  mfaEventId: string;
};

export type MfaVerification = { mfaEventId: string; validUntil: string };

export type ApiErrorOptions = {
  kind: 'offline' | 'unauthorized' | 'forbidden' | 'unavailable' | 'invalid_response';
  status?: number;
  retryable?: boolean;
};

export class ApiClientError extends Error {
  readonly kind: ApiErrorOptions['kind'];
  readonly status?: number;
  readonly retryable: boolean;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiClientError';
    this.kind = options.kind;
    this.status = options.status;
    this.retryable = options.retryable ?? false;
  }
}

export class BackendUnavailableError extends ApiClientError {
  constructor() {
    super('O servidor do piloto ainda não está disponível. Nenhuma ação foi executada.', {
      kind: 'unavailable',
      retryable: true,
    });
    this.name = 'BackendUnavailableError';
  }
}

/** Contrato da API. A implementação real será ligada quando o backend FastAPI verificado existir. */
export type MobileApi = {
  signIn(input: SignInInput): Promise<Session>;
  verifyMfa(code: string): Promise<MfaVerification>;
  getApprovalQueue(): Promise<ApprovalQueue>;
  getCaseSummary(caseId: string): Promise<CaseSummary>;
  getAuditTrail(caseId: string): Promise<AuditTrail>;
  getCitationPage(caseId: string, citation: string, page: number): Promise<CitationPage>;
  submitApprovalDecision(input: ApprovalDecisionInput): Promise<unknown>;
};

export const api: MobileApi = {
  async signIn(_input) {
    throw new BackendUnavailableError();
  },
  async getApprovalQueue() {
    throw new BackendUnavailableError();
  },
  async verifyMfa(_code) {
    throw new BackendUnavailableError();
  },
  async getCaseSummary(_caseId) {
    throw new BackendUnavailableError();
  },
  async getAuditTrail(_caseId) {
    throw new BackendUnavailableError();
  },
  async getCitationPage(_caseId, _citation, _page) {
    throw new BackendUnavailableError();
  },
  async submitApprovalDecision(_input) {
    throw new BackendUnavailableError();
  },
};

export function getApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) return error;
  return new ApiClientError('Não foi possível concluir a comunicação com o servidor.', {
    kind: 'unavailable',
    retryable: true,
  });
}
