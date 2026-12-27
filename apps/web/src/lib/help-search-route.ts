export function validateHelpSearch(search: Record<string, unknown>): { q?: string | null } {
  if (!Object.prototype.hasOwnProperty.call(search, "q") || search.q === undefined) return {};
  // null representa uma busca rejeitada e permanece estável em nova validação.
  return {
    q: typeof search.q === "string" && search.q.length <= 200 ? search.q.trim() : null,
  };
}

export function helpSearchHead(hasQuery: boolean) {
  return {
    meta: [
      { title: "Central de ajuda — DZ23 Jurídico.IA" },
      { name: "robots", content: hasQuery ? "noindex, follow" : "index, follow" },
      {
        name: "description",
        content: "Encontre informações sobre o piloto, a demonstração e a privacidade.",
      },
      { property: "og:title", content: "Central de ajuda — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Encontre informações sobre o piloto, a demonstração e a privacidade.",
      },
      { property: "og:url", content: "https://dz23juridico.com.br/ajuda" },
    ],
    links: [{ rel: "canonical", href: "https://dz23juridico.com.br/ajuda" }],
  };
}
