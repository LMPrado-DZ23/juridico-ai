export type DraftCategory = 
  | 'Petição Inicial' 
  | 'Contestação' 
  | 'Réplica' 
  | 'Recurso' 
  | 'Agravo' 
  | 'Apelação' 
  | 'Procuração' 
  | 'Contrato' 
  | 'Notificação';

/** Estados da minuta definidos pelo servidor. A interface nunca escreve estado. */
export type DraftStatus =
  | 'rascunho'
  | 'em_revisao'
  | 'devolvido'
  | 'aprovado'
  | 'exportado';

/** Estado devolvido pelo validador de citações (Bloco 4). */
export type CitationState =
  | 'CONFIRMADA'
  | 'SUBSTITUÍVEL'
  | 'FORÇADA'
  | 'INEXISTENTE'
  | 'REVOGADA'
  | 'CONTRADITÓRIA'
  | 'INDISPONÍVEL'
  | 'NÃO CONFIRMADA';

export interface LegalDraftTemplate {
  id: string;
  company_id: string;
  name: string;
  category: DraftCategory;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface LegalDraft {
  id: string;
  company_id: string;
  user_id: string;
  client_id?: string;
  process_id?: string;
  template_id?: string;
  title: string;
  content: string;
  category: DraftCategory;
  version: number;
  status: DraftStatus | string;
  created_at: string;
  updated_at: string;
  client?: { name: string };
  process?: { process_number: string; title: string };
}

export interface LegalDraftVersion {
  id: string;
  draft_id: string;
  content: string;
  version: number;
  created_at?: string;
}

/** Item da fila de aprovação devolvido pelo servidor. Campos ausentes são exibidos como não informados. */
export interface ApprovalQueueItem {
  minuta_id: string;
  titulo?: string;
  versao_exata?: number;
  hash_canonico?: string;
  vinculos_citacao?: Array<{
    citacao: string;
    fonte?: string;
    pagina?: number;
    versao_fonte?: string;
    estado?: CitationState | string;
  }>;
  alcada?: string;
  politica_alcada_versao?: string;
  limite_autorizado_reais?: number;
  teses_descartadas?: string[];
  instrucao?: string;
  advogado?: string;
  oab?: string;
}

/** Payload da decisão humana. A validação de MFA, sessão, alçada e hash é do servidor. */
export interface HumanDecisionInput {
  advogado: string;
  oab: string;
  teses: string;
  instrucao: string;
  alcada_reais: string;
  versao_politica: string;
  evento_mfa: string;
  versao_exata: number | null;
  hash_aprovado: string;
}

/** Manifesto da versão aprovada, emitido pelo serviço autorizado. */
export interface VersionManifest {
  versao?: number;
  hash_canonico?: string;
  modelos?: Array<{ papel?: string; provedor?: string; solicitado?: string; retornado?: string }>;
  prompts?: string[];
  fontes?: Array<{ fonte?: string; pagina?: number; versao?: string }>;
  aceites?: string[];
  liberacoes?: string[];
  trilha?: string;
  atualizado_em?: string;
}
