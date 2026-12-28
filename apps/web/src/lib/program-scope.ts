export type ProductSurface = "web" | "pc";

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
]);

export function isInProgramScope(pathname: string, surface: ProductSurface): boolean {
  if (surface === "web") return true;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return pcRoutes.has(path) || /^\/processos\/[^/]+$/.test(path);
}

/** Compara caminhos completos e seus descendentes sem confundir prefixos de nomes. */
export function isNavigationPathActive(pathname: string, destination: string): boolean {
  const normalize = (path: string) => path.replace(/\/+$/, "") || "/";
  const current = normalize(pathname);
  const target = normalize(destination);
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
