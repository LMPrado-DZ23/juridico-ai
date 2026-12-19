export const GOOGLE_INTEGRATION_STATUSES = [
  "indisponivel",
  "nao_conectado",
  "conectando",
  "conectado",
  "sincronizando",
  "sincronizado",
  "erro",
  "token_expirado",
  "revogado",
  "sem_permissao",
  "sessao_expirada",
] as const;

export type GoogleIntegrationStatus = (typeof GOOGLE_INTEGRATION_STATUSES)[number];

export const GOOGLE_STATUS_LABELS: Record<GoogleIntegrationStatus, string> = {
  indisponivel: "Integração indisponível",
  nao_conectado: "Não conectado",
  conectando: "Conectando",
  conectado: "Conectado",
  sincronizando: "Sincronizando",
  sincronizado: "Sincronizado",
  erro: "Erro na integração",
  token_expirado: "Token expirado",
  revogado: "Acesso revogado",
  sem_permissao: "Sem permissão",
  sessao_expirada: "Sessão expirada",
};

export function isGoogleOperationalStatus(status: GoogleIntegrationStatus): boolean {
  return status === "conectado" || status === "sincronizado";
}
