export type Tribunal =
  | "STF"
  | "STJ"
  | "TST"
  | "TSE"
  | "STM"
  | "TRF1"
  | "TRF2"
  | "TRF3"
  | "TRF4"
  | "TRF5"
  | "TRF6"
  | "TJSP"
  | "TJRJ"
  | "TJMG"
  | "TJRS";

export interface JurisprudenceDocument {
  id: string;
  company_id: string;
  tribunal: string;
  document_date: string;
  class?: string;
  subject?: string;
  number?: string;
  reporter?: string;
  summary: string;
  content: string;
  category?: string;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface JurisprudenceFavorite {
  id: string;
  company_id: string;
  user_id: string;
  document_id: string;
  document?: JurisprudenceDocument;
  notes?: string;
  created_at: string;
}

export interface JurisprudenceHistory {
  id: string;
  company_id: string;
  user_id: string;
  query?: string;
  filters: {
    tribunal?: string;
    startDate?: string;
    endDate?: string;
    class?: string;
    subject?: string;
  };
  results_count: number;
  created_at: string;
}

export interface JurisprudenceFilters {
  query?: string;
  tribunal?: string;
  dateRange?: {
    from?: Date;
    to?: Date;
  };
  class?: string;
  subject?: string;
  category?: string;
}
