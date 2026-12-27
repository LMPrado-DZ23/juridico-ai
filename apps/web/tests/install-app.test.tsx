import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallApp } from "@/components/landing/InstallApp";
import { captureInstallOffers, getInstallOffer } from "@/components/pwa/install-offer";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("instalação do aplicativo web", () => {
  it("preserva a oferta recebida antes de montar a página inicial", async () => {
    const stop = captureInstallOffers();
    try {
      const prompt = vi.fn().mockResolvedValue(undefined);
      const offer = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
        prompt,
        userChoice: Promise.resolve({ outcome: "dismissed" }),
      });
      window.dispatchEvent(offer);
      expect(getInstallOffer()).toBe(offer);
      render(<InstallApp />);
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
      });
      expect(prompt).toHaveBeenCalledOnce();
      expect(getInstallOffer()).toBeNull();
    } finally {
      stop();
    }
  });

  it("preserva uma nova oferta enquanto o diálogo anterior termina", async () => {
    render(<InstallApp />);
    let finish!: () => void;
    const waiting = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const offer = (prompt: () => Promise<void>) =>
      Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
        prompt,
        userChoice: Promise.resolve({ outcome: "dismissed" }),
      });
    const next = vi.fn().mockResolvedValue(undefined);
    act(() => {
      window.dispatchEvent(offer(() => waiting));
    });
    fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    act(() => {
      window.dispatchEvent(offer(next));
    });
    await act(async () => {
      finish();
      await waiting;
    });
    expect(screen.getByRole("button", { name: "Instalar aplicativo" })).toBeEnabled();
    expect(screen.getByRole("status")).not.toHaveTextContent("cancelada");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    });
    expect(next).toHaveBeenCalledOnce();
  });

  it("recupera o foco quando o diálogo nativo desloca o foco para o corpo", async () => {
    render(<InstallApp />);
    let finish!: () => void;
    const waiting = new Promise<void>((resolve) => {
      finish = resolve;
    });
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt: () => waiting,
          userChoice: Promise.resolve({ outcome: "accepted" }),
        }),
      );
    });
    const button = screen.getByRole("button", { name: "Instalar aplicativo" });
    button.focus();
    fireEvent.click(button);
    button.blur();
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.getByRole("heading", { name: "DZ23 no seu celular" })).toHaveFocus();
    await act(async () => {
      finish();
      await waiting;
    });
  });

  it("fecha a ajuda manual quando o navegador oferece instalação novamente", async () => {
    render(<InstallApp />);
    fireEvent.click(screen.getByRole("button", { name: "Como instalar" }));
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt: vi.fn().mockRejectedValue(new Error("indisponível")),
          userChoice: Promise.resolve({ outcome: "dismissed" }),
        }),
      );
    });
    expect(screen.queryByRole("region", { name: "Instruções de instalação" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Instalar aplicativo" }));
    });
    expect(screen.getByRole("status")).toHaveTextContent("Não foi possível");
  });

  it("mostra instruções quando o navegador não oferece instalação", () => {
    render(<InstallApp />);
    fireEvent.click(screen.getByRole("button", { name: "Como instalar" }));
    expect(screen.getByRole("region", { name: "Instruções de instalação" }).textContent).toContain(
      "Safari",
    );
    fireEvent.click(screen.getByRole("button", { name: "Como instalar" }));
    expect(screen.queryByRole("region", { name: "Instruções de instalação" })).toBeNull();
  });

  it("oferece o diálogo nativo e preserva o foco na conclusão", async () => {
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
    screen.getByRole("button", { name: "Como instalar" }).focus();
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.getByRole("status").textContent).toContain("instalado");
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "DZ23 no seu celular" }),
    );
    expect(screen.queryByRole("button", { name: "Como instalar" })).toBeNull();
  });

  it("não desloca o foco externo quando a instalação termina", () => {
    render(
      <>
        <button type="button">Outra ação</button>
        <InstallApp />
      </>,
    );
    const other = screen.getByRole("button", { name: "Outra ação" });
    other.focus();
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(document.activeElement).toBe(other);
    expect(screen.getByRole("status").textContent).toContain("instalado");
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
