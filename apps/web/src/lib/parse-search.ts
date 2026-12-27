import { defaultParseSearch, defaultStringifySearch } from "@tanstack/react-router";

// A busca de ajuda é texto, inclusive quando parece um número ou um valor JSON.
export function parseAppSearch(search: string) {
  const parsed = defaultParseSearch(search);
  const values = new URLSearchParams(search).getAll("q");
  if (values.length === 1) return { ...parsed, q: values[0] };
  if (values.length > 1) return { ...parsed, q: values };
  return parsed;
}

export function stringifyAppSearch(search: Record<string, unknown>): string {
  if (typeof search.q !== "string") return defaultStringifySearch(search);
  const { q, ...other } = search;
  const params = new URLSearchParams(defaultStringifySearch(other));
  params.set("q", q);
  return "?" + params.toString();
}
