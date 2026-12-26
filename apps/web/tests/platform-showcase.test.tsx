import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlatformGrid, PlatformShowcase } from "@/components/landing/PlatformShowcase";

describe("PlatformGrid", () => {
  it("expõe as cinco funcionalidades simultaneamente com âncoras válidas", () => {
    render(<PlatformGrid />);
    const nav = screen.getByRole("navigation", { name: "Atalhos das funcionalidades" });
    for (const [name, slug] of [
      ["Autos", "autos"],
      ["Evidências", "evidencias"],
      ["Debate", "debate"],
      ["Minutas", "minutas"],
      ["Governança", "governanca"],
    ]) {
      const link = within(nav).getByRole("link", { name });
      expect(link).toHaveAttribute("href", `#plataforma-${slug}`);
      const article = document.getElementById(`plataforma-${slug}`);
      expect(article).toContainElement(screen.getByRole("heading", { name, level: 4 }));
      expect(article?.querySelectorAll("li")).toHaveLength(4);
    }
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

let reduced: boolean;
let change: (() => void) | undefined;
beforeEach(() => {
  vi.useFakeTimers();
  reduced = false;
  change = undefined;
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      get matches() {
        return reduced;
      },
      addEventListener: (_event: string, callback: () => void) => {
        change = callback;
      },
      removeEventListener: vi.fn(),
    })),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("PlatformShowcase", () => {
  it("navega por gestos horizontais sem capturar a rolagem vertical", () => {
    render(<PlatformShowcase />);
    const panel = screen.getByRole("tabpanel");
    const selected = () => screen.getByRole("tab", { selected: true }).textContent;
    fireEvent.touchStart(panel, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(panel, { touches: [], changedTouches: [{ clientX: 110, clientY: 105 }] });
    expect(selected()).toBe("Evidências");
    fireEvent.touchStart(panel, { touches: [{ clientX: 110, clientY: 100 }] });
    fireEvent.touchEnd(panel, { touches: [], changedTouches: [{ clientX: 205, clientY: 105 }] });
    expect(selected()).toBe("Autos");
    fireEvent.touchStart(panel, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(panel, { touches: [], changedTouches: [{ clientX: 130, clientY: 220 }] });
    expect(selected()).toBe("Autos");
    fireEvent.touchStart(panel, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchCancel(panel);
    fireEvent.touchEnd(panel, { touches: [], changedTouches: [{ clientX: 100, clientY: 100 }] });
    expect(selected()).toBe("Autos");
  });

  it("navega por abas, controles e teclado", () => {
    render(<PlatformShowcase />);
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByRole("tab", { name: "Evidências" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    const tab = screen.getByRole("tab", { name: "Autos" });
    fireEvent.keyDown(tab, { key: "End" });
    expect(screen.getByRole("tab", { name: "Governança" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Governança" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Autos" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/dados exclusivamente ilustrativos/)).toBeInTheDocument();
  });

  it("alterna por timer e pausa com controles, hover e foco", () => {
    render(<PlatformShowcase />);
    const region = screen.getByRole("region", { name: "Funcionalidades da plataforma" });
    const selected = () => screen.getByRole("tab", { selected: true }).textContent;
    act(() => vi.advanceTimersByTime(6000));
    expect(selected()).toBe("Evidências");
    fireEvent.mouseEnter(region);
    act(() => vi.advanceTimersByTime(12000));
    expect(selected()).toBe("Evidências");
    fireEvent.mouseLeave(region);
    fireEvent.focus(screen.getByRole("tab", { name: "Evidências" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(selected()).toBe("Evidências");
    fireEvent.blur(screen.getByRole("tab", { name: "Evidências" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(selected()).toBe("Evidências");
    fireEvent.click(screen.getByRole("button", { name: "Retomar" }));
    act(() => vi.advanceTimersByTime(6000));
    expect(selected()).toBe("Debate");
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(selected()).toBe("Debate");
    fireEvent.click(screen.getByRole("button", { name: "Retomar" }));
    act(() => vi.advanceTimersByTime(6000));
    expect(selected()).toBe("Minutas");
  });

  it("respeita a preferência de movimento reduzido", () => {
    reduced = true;
    render(<PlatformShowcase />);
    expect(screen.getByRole("button", { name: "Pausar" })).toBeDisabled();
    act(() => vi.advanceTimersByTime(18000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Autos");
    act(() => {
      reduced = false;
      change?.();
    });
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Evidências");
  });

  it("pausa ao focar o controle e retoma apenas com a ação identificada", () => {
    render(<PlatformShowcase />);
    const region = screen.getByRole("region", { name: "Funcionalidades da plataforma" });
    expect(region.querySelector("button")).toBe(screen.getByRole("button", { name: "Pausar" }));
    fireEvent.focus(screen.getByRole("button", { name: "Pausar" }));
    const resume = screen.getByRole("button", { name: "Retomar" });
    fireEvent.click(resume, { detail: 0 });
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Evidências");
  });

  it("mantém a rotação desativada se a preferência de movimento não estiver disponível", () => {
    vi.stubGlobal("matchMedia", undefined);
    render(<PlatformShowcase />);
    expect(screen.getByRole("button", { name: "Pausar" })).toBeDisabled();
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Autos");
  });

  it("pausa novamente ao mover o foco dentro do carrossel após retomar pelo teclado", () => {
    render(<PlatformShowcase />);
    const control = screen.getByRole("button", { name: "Pausar" });
    fireEvent.focus(control);
    fireEvent.click(screen.getByRole("button", { name: "Retomar" }), { detail: 0 });
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Evidências");
    fireEvent.blur(control, { relatedTarget: screen.getByRole("tab", { name: "Evidências" }) });
    fireEvent.focus(screen.getByRole("tab", { name: "Evidências" }), { relatedTarget: control });
    expect(screen.getByRole("button", { name: "Retomar" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Evidências");
  });

  it.each(["mouse", "touch"])("preserva pausa e retomada explícitas por %s", (pointerType) => {
    render(<PlatformShowcase />);
    const control = screen.getByRole("button", { name: "Pausar" });
    fireEvent.pointerDown(control, { pointerType });
    fireEvent.focus(control);
    fireEvent.click(control, { detail: 1 });
    expect(screen.getByRole("button", { name: "Retomar" })).toBe(control);
    fireEvent.pointerDown(control, { pointerType });
    fireEvent.click(control, { detail: 1 });
    expect(screen.getByRole("button", { name: "Pausar" })).toBe(control);
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Evidências");
  });

  it("anuncia navegação manual sem anunciar a rotação automática", () => {
    render(<PlatformShowcase />);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(6000));
    expect(status).toBeEmptyDOMElement();
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(status).toHaveTextContent("Sala de debate, 3 de 5");
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(status).toHaveTextContent("Matriz de evidências, 2 de 5");
    act(() => vi.advanceTimersByTime(6000));
    expect(status).toHaveTextContent("Matriz de evidências, 2 de 5");
  });
});
