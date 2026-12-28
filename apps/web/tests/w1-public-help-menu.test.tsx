import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const search = vi.hoisted(() => ({ q: "" }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    onClick,
  }: {
    to: string;
    children: React.ReactNode;
    onClick?: () => void;
  }) => (
    <a href={to} onClick={onClick}>
      {children}
    </a>
  ),
  createFileRoute: () => (options: object) => ({
    options,
    useSearch: () => search,
  }),
}));
vi.mock("@/components/public/PublicFooter", () => ({ PublicFooter: () => null }));
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { Route } from "@/routes/ajuda";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  search.q = "";
});

describe("menu público móvel", () => {
  it("inclui piloto, fecha por Escape com foco e por interação externa", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    render(
      <PublicPageShell>
        <main>Conteúdo</main>
      </PublicPageShell>,
    );
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    const nav = screen.getByRole("navigation", { name: "Navegação pública móvel" });
    expect(nav.querySelector('a[href="/piloto"]')).not.toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    fireEvent.pointerDown(screen.getByText("Conteúdo"));
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("fecha o menu ao mudar para a largura de desktop", () => {
    const media = new EventTarget() as EventTarget & { matches: boolean };
    media.matches = false;
    vi.stubGlobal("matchMedia", () => media);
    render(<PublicPageShell>Conteúdo</PublicPageShell>);
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    media.matches = true;
    act(() => {
      media.dispatchEvent(new Event("change"));
    });
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("busca da ajuda", () => {
  it("renderiza a consulta da rota no servidor e ignora acentos", () => {
    search.q = "HOMOLOGACAO";
    const Page = Route.options.component!;
    const html = renderToString(<Page />);
    expect(html).toContain("Como funciona o piloto?");
    expect(html).not.toContain("Como exercer direitos de privacidade?");
  });

  it("informa ausência e oferece limpeza", () => {
    search.q = "termo inexistente";
    const Page = Route.options.component!;
    render(<Page />);
    expect(screen.getByRole("status").textContent).toContain("Nenhuma resposta");
    expect(screen.getByText("Limpar busca")).toBeTruthy();
  });
});
