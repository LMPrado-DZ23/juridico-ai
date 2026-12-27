import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => () => ({}),
  Link: ({ children }: { children: React.ReactNode }) => <a href="#ajuda">{children}</a>,
}));
vi.mock("@/components/public/PublicPageShell", () => ({ PublicPageShell: () => null }));

import { HelpTopics } from "../src/routes/ajuda";

afterEach(cleanup);

function getHeading(headings: HTMLElement[], index: number): HTMLElement {
  const heading = headings[index];
  expect(heading).toBeDefined();
  if (!heading) throw new Error(`Título ausente no índice ${index}`);
  return heading;
}

describe("busca acessível da Central de ajuda", () => {
  it("anuncia resultados e devolve o foco ao campo ao limpar", () => {
    render(<HelpTopics />);
    const input = screen.getByRole("searchbox", { name: "Buscar na ajuda" });
    fireEvent.change(input, { target: { value: "xyzsemresposta" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByRole("status")).toHaveTextContent("0 resultados para a busca.");
    expect(screen.getByText(/Nenhuma resposta encontrada/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(input).toHaveFocus();
    expect(input).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("Explore todos os tópicos");
  });

  it("permite navegar pelos títulos com setas, Home e End", () => {
    render(<HelpTopics />);
    const headings = screen.getAllByRole("heading", { level: 2 });
    const first = getHeading(headings, 0);
    const second = getHeading(headings, 1);
    const last = getHeading(headings, headings.length - 1);
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: "ArrowUp" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "End" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: "Home" });
    expect(first).toHaveFocus();
  });

  it("anuncia a contagem após a busca e navega apenas pelos resultados", () => {
    render(<HelpTopics />);
    const input = screen.getByRole("searchbox", { name: "Buscar na ajuda" });
    fireEvent.change(input, { target: { value: "Matriz de provas" } });
    fireEvent.submit(input.closest("form")!);
    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(screen.getByRole("status")).toHaveTextContent(`${headings.length} resultado`);
    const first = getHeading(headings, 0);
    const last = getHeading(headings, headings.length - 1);
    first.focus();
    fireEvent.keyDown(first, { key: "End" });
    expect(last).toHaveFocus();
  });
});
