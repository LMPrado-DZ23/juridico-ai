import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallApp } from "@/components/landing/InstallApp";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("instalação do aplicativo web", () => {
  it("mostra instruções quando o navegador não oferece instalação", () => {
    render(<InstallApp />);
    fireEvent.click(screen.getByRole("button", { name: "Como instalar" }));
    expect(screen.getByRole("region", { name: "Instruções de instalação" }).textContent).toContain(
      "Safari",
    );
    fireEvent.click(screen.getByRole("button", { name: "Como instalar" }));
    expect(screen.queryByRole("region", { name: "Instruções de instalação" })).toBeNull();
  });

  it("oferece o diálogo nativo e oculta a seção após instalar", async () => {
    render(<InstallApp />);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" }),
    });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    });
    expect(prompt).toHaveBeenCalledOnce();
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.queryByRole("heading", { name: "DZ23 no seu celular" })).toBeNull();
  });

  it("oferece instruções se o diálogo nativo falhar", async () => {
    render(<InstallApp />);
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt: vi.fn().mockRejectedValue(new Error("indisponível")),
          userChoice: Promise.resolve({ outcome: "dismissed" }),
        }),
      );
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    });
    expect(screen.getByRole("region", { name: "Instruções de instalação" }).textContent).toContain(
      "Safari",
    );
    expect(screen.getByRole("status").textContent).toContain("Não foi possível");
    expect(screen.getByRole("button", { name: "Como instalar" })).toBeEnabled();
  });

  it("informa o cancelamento do diálogo nativo", async () => {
    render(<InstallApp />);
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt: vi.fn().mockResolvedValue(undefined),
          userChoice: Promise.resolve({ outcome: "dismissed" }),
        }),
      );
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    });
    expect(screen.getByRole("status").textContent).toContain("cancelada");
  });
});
