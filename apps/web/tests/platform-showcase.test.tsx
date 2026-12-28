import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlatformShowcase } from "@/components/landing/PlatformShowcase";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("PlatformShowcase", () => {
  it("exibe as cinco áreas simultaneamente, sem depender de navegação", () => {
    render(<PlatformShowcase />);
    const region = screen.getByRole("region", { name: "Funcionalidades da plataforma" });
    for (const heading of [
      "Autos organizados",
      "Matriz de evidências",
      "Sala de debate",
      "Revisão de minutas",
      "Registro de governança",
    ]) {
      expect(within(region).getByRole("heading", { name: heading })).toBeVisible();
    }
  });

  it("identifica cada exemplo e associa rótulos aos respectivos dados", () => {
    render(<PlatformShowcase />);
    const card = screen.getByRole("heading", { name: "Matriz de evidências" }).closest("article");
    expect(card).not.toBeNull();
    expect(card).toHaveTextContent("Exemplo");
    expect(card?.querySelector("dt")).toHaveTextContent("Documento A");
    expect(card?.querySelector("dd")).toHaveTextContent("Fonte vinculada");
  });

  it("mantém o conteúdo estável com o tempo e sem controles de carrossel", () => {
    vi.useFakeTimers();
    render(<PlatformShowcase />);
    vi.advanceTimersByTime(18000);
    expect(screen.getByRole("heading", { name: "Autos organizados" })).toBeVisible();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    for (const name of ["Anterior", "Próxima", "Pausar", "Retomar"]) {
      expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
    }
  });

  it("mantém os exemplos disponíveis com movimento reduzido", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    render(<PlatformShowcase />);
    expect(screen.getByRole("heading", { name: "Registro de governança" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Autos organizados" })).toBeVisible();
  });
});
