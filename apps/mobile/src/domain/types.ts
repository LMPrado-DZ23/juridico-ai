export type BackendAvailability = 'disponivel' | 'indisponivel' | 'offline' | 'desconhecido';

import type { ApprovalQueue as SharedApprovalQueue, StoredSession } from '@dz23/contracts';

export type ApprovalQueue = SharedApprovalQueue;

export type CaseSummary = {
  id: string;
  title: string;
  completeness: { filesProcessed: number; filesTotal: number; pagesProcessed: number; pagesTotal: number };
  citationStatus: 'confirmada' | 'nao_confirmada' | 'indisponivel' | 'contraditoria';
};

export type AuditTrail = { events: ReadonlyArray<{ id: string; type: string; createdAt: string }> };

export type Session = StoredSession;
