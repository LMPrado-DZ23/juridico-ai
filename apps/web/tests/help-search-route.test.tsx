import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { parseAppSearch } from "../src/lib/parse-search";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  search: {} as { q?: string | null },
}));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  Link: ({ children }: { children: React.ReactNode }) => <a href="#ajuda">{children}</a>,
}));
vi.mock("@/components/public/PublicPageShell", () => ({
  PublicPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
import { HelpPage } from "../src/components/public/HelpPage";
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
    const html = renderToString(<HelpPage search={state.search} />);
    expect(html).toContain("Matriz de provas");
    expect(replace).not.toHaveBeenCalled();
    const view = render(<HelpPage search={state.search} />);
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(window.location.pathname).toBe("/ajuda");
    expect(window.history.state).toEqual({ key: "historico" });
    expect(replace).toHaveBeenCalledTimes(1);
    view.rerender(<HelpPage search={state.search} />);
    expect(replace).toHaveBeenCalledTimes(1);
    state.search = validateHelpSearch({});
    view.rerender(<HelpPage search={state.search} />);
    expect(screen.getByRole("searchbox")).toHaveValue("Matriz de provas");
    expect(screen.getByRole("heading", { name: "Matriz de provas" })).toBeTruthy();
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it("informa a rejeição ao usuário", () => {
    state.search = validateHelpSearch({ q: ["um", "dois"] });
    render(<HelpPage search={state.search} />);
    expect(screen.getByRole("alert").textContent).toContain("único termo de texto");
  });

  it("remove o alerta da rota após uma nova busca válida sem perder o foco", () => {
    window.history.replaceState({ key: "historico" }, "", "/ajuda?q=um&q=dois#topo");
    const view = render(<HelpPage search={{ q: null }} />);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(window.location.search).toBe("");
    expect(window.location.hash).toBe("#topo");
    expect(window.history.state).toEqual({ key: "historico" });
    const input = screen.getByRole("searchbox", { name: "Buscar na ajuda" });
    input.focus();
    fireEvent.change(input, { target: { value: "Matriz de provas" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("heading", { name: "Matriz de provas" })).toBeTruthy();
    expect(document.activeElement).toBe(input);
    view.rerender(<HelpPage search={{ q: "provas" }} />);
    view.rerender(<HelpPage search={{ q: null }} />);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("hidrata o HTML da busca sem divergências e preserva os resultados após limpar a URL", async () => {
    const search = validateHelpSearch({ q: "Matriz de provas" });
    window.history.replaceState({ key: "historico" }, "", "/ajuda?q=Matriz%20de%20provas");
    const container = document.createElement("div");
    container.innerHTML = renderToString(<HelpPage search={search} />);
    document.body.append(container);
    const onRecoverableError = vi.fn();
    let root: Root | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, <HelpPage search={search} />, { onRecoverableError });
      });
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(window.location.search).toBe("");
      expect(window.history.state).toEqual({ key: "historico" });
      expect(screen.getByRole("searchbox")).toHaveValue("Matriz de provas");
      expect(screen.getByRole("heading", { name: "Matriz de provas" })).toBeTruthy();
    } finally {
      await act(async () => root?.unmount());
      container.remove();
    }
  });
});
