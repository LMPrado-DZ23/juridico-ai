// Rotas pÃºblicas sÃ£o exatas para nÃ£o liberar descendentes privados.
const publicPaths = new Set([
  "/",
  "/areas-juridicas",
  "/planos",
  "/privacidade",
  "/termos",
  "/precos",
  "/ajuda",
  "/demo",
  "/piloto",
]);

export function normalizePublicPath(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

export function isPublicRoute(pathname: string) {
  pathname = normalizePublicPath(pathname);
  return publicPaths.has(pathname) || pathname === "/auth" || pathname.startsWith("/auth/");
}

// Somente páginas públicas finais e indexáveis entram no sitemap.
export const indexablePublicPaths = [
  "/",
  "/areas-juridicas",
  "/precos",
  "/ajuda",
  "/demo",
  "/piloto",
  "/privacidade",
  "/termos",
] as const;

export function isIndexablePublicRoute(pathname: string) {
  return (indexablePublicPaths as readonly string[]).includes(normalizePublicPath(pathname));
}
