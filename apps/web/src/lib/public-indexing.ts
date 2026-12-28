/** Rotas públicas indexáveis. Novas rotas são privadas por padrão. */
const INDEXABLE_PATHS = new Set([
  "/",
  "/ajuda",
  "/areas-juridicas",
  "/planos",
  "/privacidade",
  "/termos",
]);

export function isIndexablePublicPath(pathname: string): boolean {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  return INDEXABLE_PATHS.has(normalized);
}

/** Aplica a diretiva HTTP também a erros e rotas sem componente de página. */
export function protectIndexing(request: Request, response: Response): Response {
  const pathname = new URL(request.url).pathname;
  if (
    (request.method === "GET" || request.method === "HEAD") &&
    response.status >= 200 &&
    response.status < 300 &&
    isIndexablePublicPath(pathname)
  ) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
