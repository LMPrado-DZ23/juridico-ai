import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));
import { PublicNotFoundPage } from "../src/components/public/PublicNotFoundPage";

afterEach(cleanup);

describe("página pública não encontrada", () => {
  it("oferece destinos públicos e busca progressiva na ajuda", () => {
    render(<PublicNotFoundPage />);
    expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Central de ajuda" }).getAttribute("href")).toBe(
      "/ajuda",
    );
    expect(screen.getByRole("link", { name: "Voltar ao início" }).getAttribute("href")).toBe("/");
    const input = screen.getByRole("searchbox", { name: "Buscar na ajuda" });
    expect(input.getAttribute("name")).toBe("q");
    expect(input.closest("form")?.getAttribute("action")).toBe("/ajuda");
    expect(input.closest("form")?.getAttribute("method")).toBe("get");
    expect(screen.getByText(/Evite incluir nomes/)).toBeTruthy();
  });
});
