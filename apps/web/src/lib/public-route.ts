// Rotas públicas são exatas para não liberar descendentes privados.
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
