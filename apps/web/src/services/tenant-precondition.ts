// Precondição de concorrência proposta para W-2. O servidor deve comparar com
// a empresa autorizada pela sessão antes de qualquer alteração.
export function tenantPrecondition(companyId: string): Record<string, string> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(companyId)) {
    throw new Error("Contexto de empresa inválido.");
  }
  return { "X-Expected-Company-Id": companyId };
}
