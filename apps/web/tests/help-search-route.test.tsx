import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { parseAppSearch } from "../src/lib/parse-search";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  search: {} as { q?: string | null },
}));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => () => ({ useSearch: () => state.search }),
  Link: ({ children }: { children: React.ReactNode }) => <a href="#ajuda">{children}</a>,
}));
vi.mock("@/components/public/PublicPageShell", () => ({
  PublicPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
import { HelpPage } from "../src/routes/ajuda";
import { helpSearchHead, validateHelpSearch } from "../src/lib/help-search-route";

afterEach(() => {
  cleanup();
  state.search = {};
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("parâmetros públicos da ajuda", () => {
  it("mantém a página base indexável e buscas fora do índice sem expor termos nos metadados", () => {
    expect(validateHelpSearch({})).toEqual({});
    expect(validateHelpSearch(validateHelpSearch({}))).toEqual({});
    expect(helpSearchHead(false).meta).toContainEqual({ name: "robots", content: "index, follow" });
    const search = validateHelpSearch({ q: "termo privado" });
    const head = helpSearchHead(search.q !== undefined);
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex, follow" });
    expect(JSON.stringify(head)).not.toContain("termo privado");
    expect(head.links[0]?.href).toBe("https://dz23juridico.com.br/ajuda");
  });

  it.each(["123", "true", "false", "null", "1e3"])("preserva o texto literal %s", (q) => {
    const search = validateHelpSearch(parseAppSearch(`?q=${q}`));
    expect(search).toEqual({ q });
    expect(validateHelpSearch(search)).toEqual(search);
  });
  it.each(["?q=a&q=b", "?q=a&q=a"])("rejeita explicitamente a busca repetida %s", (url) => {
    const search = validateHelpSearch(parseAppSearch(url));
    expect(search).toEqual({ q: null });
    expect(validateHelpSearch(search)).toEqual(search);
  });

  it("renderiza no servidor antes de limpar a URL no cliente, preservando a busca", async () => {
    state.search = validateHelpSearch({ q: "Matriz de provas" });
    window.history.replaceState({ key: "historico" }, "", "/ajuda?q=Matriz%20de%20provas");
    const replace = vi.spyOn(window.history, "replaceState");
    const html = renderToString(<HelpPage />);
    expect(html).toContain("Matriz de provas");
    expect(replace).not.toHaveBeenCalled();
    const view = render(<HelpPage />);
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(window.location.pathname).toBe("/ajuda");
    expect(window.history.state).toEqual({ key: "historico" });
    expect(replace).toHaveBeenCalledTimes(1);
    view.rerender(<HelpPage />);
    expect(replace).toHaveBeenCalledTimes(1);
    state.search = validateHelpSearch({});
    view.rerender(<HelpPage />);
    expect(screen.getByRole("searchbox")).toHaveValue("Matriz de provas");
    expect(screen.getByRole("heading", { name: "Matriz de provas" })).toBeTruthy();
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it("informa a rejeição ao usuário", () => {
    state.search = validateHelpSearch({ q: ["um", "dois"] });
    render(<HelpPage />);
    expect(screen.getByRole("alert").textContent).toContain("único termo de texto");
  });
});
