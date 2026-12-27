// O destino vive apenas na memória desta página e nunca inclui a busca ou o fragmento.
const allowedPaths = new Set([
  "/dashboard",
  "/processos",
  "/aprovacoes",
  "/notificacoes",
  "/perfil",
  "/minha-empresa",
  "/configuracoes",
  "/auditoria",
  "/documentos",
  "/pecas-juridicas",
  "/debate",
  "/jurisprudencia",
  "/agenda",
  "/portal-cliente",
  "/portal-cliente/processos",
  "/portal-cliente/documentos",
  "/portal-cliente/contratos",
  "/portal-cliente/financeiro",
  "/portal-cliente/notificacoes",
  "/portal-cliente/solicitacoes",
]);

export function isSafeLoginDestination(path: unknown): path is string {
  if (typeof path !== "string" || path.length > 100) return false;
  if (
    [...path].some((character) => character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127)
  )
    return false;
  if (/[\\%?#]/.test(path)) return false;
  return allowedPaths.has(path) || /^\/processos\/[A-Za-z0-9_-]{1,80}$/.test(path);
}

let pending: { path: string; expiresAt: number } | undefined;
const DESTINATION_TTL_MS = 10 * 60_000;

export function rememberLoginDestination(path: unknown): void {
  if (typeof window === "undefined") return;
  pending = isSafeLoginDestination(path)
    ? { path, expiresAt: Date.now() + DESTINATION_TTL_MS }
    : undefined;
}

export function takeLoginDestination(): string {
  if (typeof window === "undefined") return "/dashboard";
  const destination = pending;
  pending = undefined;
  return destination &&
    destination.expiresAt > Date.now() &&
    isSafeLoginDestination(destination.path)
    ? destination.path
    : "/dashboard";
}
