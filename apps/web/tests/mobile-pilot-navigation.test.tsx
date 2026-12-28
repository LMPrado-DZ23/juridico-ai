import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MobilePilotNavigation, mobilePilotDestinations } from "../src/components/layout/MobilePilotNavigation";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props}>{children}</a>
  ),
}));

describe("Navegação móvel do piloto", () => {
  it("aguarda permissões e não expõe destinos protegidos", () => {
    expect(mobilePilotDestinations(["process.view"], true, false)).toEqual([]);
    expect(mobilePilotDestinations(["process.view"], false, true).map((item) => item.path))
      .toEqual(["/processos", "/notificacoes"]);
  });

  it("indica a página atual e oferece os quatro destinos ao administrador autorizado", () => {
    render(<MobilePilotNavigation pathname="/processos/123" permissions={[]} isAdmin permissionsReady />);
    expect(screen.getByRole("navigation", { name: "Navegação rápida do piloto" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Processos" })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("link")).toHaveLength(4);
  });
});
