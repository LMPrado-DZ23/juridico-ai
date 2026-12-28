export type ProductSurface = "web" | "pc";

// Documentos institucionais permanecem públicos em ambas as superfícies.
export function isPublicLegalPath(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === "/privacidade" || path === "/termos";
}

/** Sem configuração, preserva a Web. Valores desconhecidos restringem o escopo. */
export function resolveProductSurface(value: unknown): ProductSurface {
  return value === undefined || value === "" || value === "web" ? "web" : "pc";
}

// Rotas existentes relacionadas ao lançamento do programa. As demais aguardam seus portões.
const pcRoutes = new Set([
  "/dashboard",
  "/processos",
  "/documentos",
  "/ia",
  "/debate",
  "/pecas-juridicas",
  "/aprovacoes",
  "/configuracoes",
  "/minha-empresa",
  "/auditoria",
  "/perfil",
  "/notificacoes",
  "/ajuda",
]);

export function isInProgramScope(pathname: string, surface: ProductSurface): boolean {
  if (surface === "web" || isPublicLegalPath(pathname)) return true;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return pcRoutes.has(path) || /^\/processos\/[^/]+$/.test(path);
}

const normalizeNavigationPath = (path: string) => path.replace(/\/+$/, "") || "/";

export function isNavigationPathCurrent(pathname: string, destination: string): boolean {
  return normalizeNavigationPath(pathname) === normalizeNavigationPath(destination);
}

/** Compara caminhos completos e seus descendentes sem confundir prefixos de nomes. */
export function isNavigationPathActive(pathname: string, destination: string): boolean {
  const current = normalizeNavigationPath(pathname);
  const target = normalizeNavigationPath(destination);
  return current === target || (target !== "/" && current.startsWith(`${target}/`));
}

export function filterProgramMenu<T extends { items: { path: string }[] }>(
  groups: T[],
  surface: ProductSurface,
): T[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => isInProgramScope(item.path, surface)),
    }))
    .filter((group) => group.items.length > 0);
}
