// Rotas p√∫blicas s√£o exatas para n√£o liberar descendentes privados.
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

export function isPublicRoute(pathname: string) {
  return publicPaths.has(pathname) || pathname === "/auth" || pathname.startsWith("/auth/");
}

// Somente p·ginas p˙blicas finais e index·veis entram no sitemap.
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
  return (indexablePublicPaths as readonly string[]).includes(pathname);
}
