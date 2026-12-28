import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgramAiOverview } from "@/modules/ai/ProgramAiOverview";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
afterEach(cleanup);

describe("PC17 visão de IA", () => {
  it("explica a disponibilidade sem inventar conexão ou gastos", () => {
    render(<ProgramAiOverview />);
    expect(screen.getByRole("heading", { name: "Inteligência artificial" })).toBeTruthy();
    expect(screen.getByText(/Nenhum provedor foi conectado/)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Limites e gastos" }), { key: "Enter" });
    expect(screen.getByText(/Nenhum valor está disponível/)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Privacidade" }), { key: "Enter" });
    expect(screen.getByRole("heading", { name: "Dados enviados à IA" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Consultar ajuda do programa" }).getAttribute("href"),
    ).toBe("/ajuda");
  });
});
