import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ensurePwaRegistration } from "@/components/pwa/registration";
import { PwaUpdateNotice } from "@/components/pwa/PwaUpdateNotice";

const originalWorker = Object.getOwnPropertyDescriptor(navigator, "serviceWorker");
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  if (originalWorker) Object.defineProperty(navigator, "serviceWorker", originalWorker);
  else Reflect.deleteProperty(navigator, "serviceWorker");
});

function fixture() {
  const registration = Object.assign(new EventTarget(), {
    waiting: null,
    installing: null,
    update: vi.fn().mockResolvedValue(undefined),
  });
  const workers = Object.assign(new EventTarget(), {
    controller: null,
    getRegistration: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(registration),
  });
  return { registration, workers, container: workers as unknown as ServiceWorkerContainer };
}

describe("registro PWA", () => {
  it("agrupa chamadas concorrentes e reutiliza o registro existente", async () => {
    const { workers, container, registration } = fixture();
    const first = ensurePwaRegistration(container);
    const second = ensurePwaRegistration(container);
    expect(first).toBe(second);
    await expect(first).resolves.toBe(registration);
    expect(workers.register).toHaveBeenCalledOnce();
    expect(workers.register).toHaveBeenCalledWith("/sw.js");
    workers.getRegistration.mockResolvedValue(registration);
    await expect(ensurePwaRegistration(container)).resolves.toBe(registration);
    expect(workers.register).toHaveBeenCalledOnce();
  });

  it("libera nova tentativa depois de falha compartilhada", async () => {
    const { workers, container, registration } = fixture();
    workers.register.mockRejectedValueOnce(new Error("indisponivel"));
    const first = ensurePwaRegistration(container);
    const second = ensurePwaRegistration(container);
    await expect(first).rejects.toThrow("indisponivel");
    await expect(second).rejects.toThrow("indisponivel");
    await expect(ensurePwaRegistration(container)).resolves.toBe(registration);
    expect(workers.register).toHaveBeenCalledTimes(2);
  });

  it("oferece recuperacao apos falha e tenta novamente ao solicitar", async () => {
    const { workers, registration } = fixture();
    workers.register.mockRejectedValueOnce(new Error("indisponivel"));
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: workers });
    vi.stubEnv("PROD", true);
    render(<PwaUpdateNotice />);
    const retry = await screen.findByRole("button", { name: /Tentar verificar novamente/ });
    fireEvent.click(retry);
    await waitFor(() => expect(workers.register).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: /Tentar verificar novamente/ })).toBeNull(),
    );
    expect(registration.update).not.toHaveBeenCalled();
  });
  it("nao consulta nem registra antes do load, mesmo com chamadas concorrentes", async () => {
    const ready = vi.spyOn(document, "readyState", "get").mockReturnValue("interactive");
    const { workers, container, registration } = fixture();
    const first = ensurePwaRegistration(container);
    const second = ensurePwaRegistration(container);
    await Promise.resolve();
    expect(first).toBe(second);
    expect(workers.getRegistration).not.toHaveBeenCalled();
    expect(workers.register).not.toHaveBeenCalled();
    ready.mockReturnValue("complete");
    window.dispatchEvent(new Event("load"));
    await expect(first).resolves.toBe(registration);
    await expect(second).resolves.toBe(registration);
    expect(workers.register).toHaveBeenCalledOnce();
  });

  it("mantem foco no retry em andamento e impede acionamento repetido", async () => {
    const { workers } = fixture();
    let rejectAttempt!: (error: Error) => void;
    const attempt = new Promise<never>((_resolve, reject) => {
      rejectAttempt = reject;
    });
    workers.register.mockRejectedValueOnce(new Error("indisponivel")).mockReturnValueOnce(attempt);
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: workers });
    vi.stubEnv("PROD", true);
    render(<PwaUpdateNotice />);
    const retry = await screen.findByRole("button", { name: /Tentar verificar novamente/ });
    retry.focus();
    fireEvent.click(retry);
    await waitFor(() => expect(workers.register).toHaveBeenCalledTimes(2));
    expect(retry).toHaveFocus();
    expect(retry).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(retry);
    expect(workers.register).toHaveBeenCalledTimes(2);
    await act(async () => {
      rejectAttempt(new Error("indisponivel"));
    });
    await waitFor(() => expect(retry).toHaveAttribute("aria-disabled", "false"));
    expect(retry).toHaveFocus();
  });
});
