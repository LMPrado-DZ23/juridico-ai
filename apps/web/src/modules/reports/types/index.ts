export type ReportType = 
  | 'clients' 
  | 'processes' 
  | 'finance' 
  | 'contracts' 
  | 'deadlines' 
  | 'productivity';

export type ExportFormat = 'pdf' | 'excel' | 'csv';

export interface ReportFilters {
  start_date?: string;
  end_date?: string;
  status?: string;
  category_id?: string;
  user_id?: string;
}

export interface ReportMetadata {
  id: ReportType;
  title: string;
  description: string;
  permission: string;
}
