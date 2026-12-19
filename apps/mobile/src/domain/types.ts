import type { ApprovalQueue as SharedApprovalQueue, ApprovalQueueItem as SharedApprovalQueueItem, StoredSession } from '@dz23/contracts';

export type BackendAvailability = 'disponivel' | 'indisponivel' | 'offline' | 'desconhecido';
export type NetworkStatus = 'online' | 'offline' | 'unknown';
export type ApiErrorKind = 'offline' | 'unauthorized' | 'forbidden' | 'unavailable' | 'invalid_response';
export type Screen = 'fila' | 'caso' | 'trilha';
export type CitationStatus = 'confirmada' | 'nao_confirmada' | 'indisponivel' | 'contraditoria';
export type ApprovalDecision = 'aprovar' | 'devolver';

export type ApprovalQueue = SharedApprovalQueue;
export type ApprovalQueueItem = SharedApprovalQueueItem;
export type Session = StoredSession;

export type CaseSummary = {
  id: string;
  title: string;
  reference?: string;
  completeness: { filesProcessed: number; filesTotal: number; pagesProcessed: number; pagesTotal: number };
  citationStatus: CitationStatus;
  citation?: { reference: string; page: number };
  pendingAttention?: string;
};

export type AuditTrailEvent = {
  id: string;
  type: string;
  createdAt: string;
  actorLabel?: string;
  detail?: string;
};

export type AuditTrail = { events: ReadonlyArray<AuditTrailEvent> };

export type CitationPage = {
  caseId: string;
  citation: string;
  page: number;
  totalPages?: number;
  text: string;
  sourceLabel?: string;
};

export type AuthState = 'checking' | 'signed_out' | 'authenticated' | 'session_expired';
