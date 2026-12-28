import { createBrowserHistory, createMemoryHistory } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  installHistorySessionValidation,
  SessionValidationError,
  showSessionValidationNotice,
} from "../src/services/history-session-cache";

afterEach(() => {
  document.body.style.visibility = "";
  document.getElementById("session-validation-notice")?.remove();
});

describe("Contrato real do TanStack History", () => {
  it("aguarda o destino protegido em PUSH e bloqueia falha", async () => {
    const history = createMemoryHistory({ initialEntries: ["/"] });
    let reject!: (error: Error) => void;
    const validate = vi.fn(
      () =>
        new Promise<void>((_, fail) => {
          reject = fail;
        }),
    );
    const failure = vi.fn(showSessionValidationNotice);
    const dispose = installHistorySessionValidation(history, validate, failure);
    history.push("/processos?pagina=2");
    expect(validate).toHaveBeenCalledWith("/processos");
    expect(history.location.pathname).toBe("/");
    reject(new SessionValidationError("invalid"));
    await vi.waitFor(() => expect(failure).toHaveBeenCalled());
    expect(history.location.pathname).toBe("/");
    expect(document.querySelector("#session-validation-notice a")?.getAttribute("href")).toBe(
      "/auth/login",
    );
    dispose();
  });

  it("valida REPLACE e retoma o destino após falha de rede", async () => {
    const history = createMemoryHistory({ initialEntries: ["/"] });
    const validate = vi
      .fn()
      .mockRejectedValueOnce(new SessionValidationError("network"))
      .mockResolvedValue(undefined);
    const dispose = installHistorySessionValidation(history, validate, showSessionValidationNotice);
    history.replace("/processos");
    await vi.waitFor(() =>
      expect(document.querySelector("#session-validation-notice button")).not.toBeNull(),
    );
    expect(history.location.pathname).toBe("/");
    (document.querySelector("#session-validation-notice button") as HTMLButtonElement).click();
    await vi.waitFor(() => expect(history.location.pathname).toBe("/processos"));
    expect(validate).toHaveBeenCalledTimes(2);
    dispose();
  });

  it("usa o destino real do POP do navegador e mantém recuperação acessível", async () => {
    window.history.replaceState(null, "", "/");
    const history = createBrowserHistory({ window });
    history.push("/processos");
    await Promise.resolve();
    history.flush?.();
    const validate = vi.fn().mockRejectedValue(new SessionValidationError("invalid"));
    const failure = vi.fn(showSessionValidationNotice);
    const dispose = installHistorySessionValidation(history, validate, failure);
    try {
      window.history.back();
      await vi.waitFor(() => expect(failure).toHaveBeenCalled());
      expect(validate).toHaveBeenCalledWith("/");
      expect(document.body.style.visibility).toBe("hidden");
      expect(document.querySelector("#session-validation-notice a")?.getAttribute("href")).toBe(
        "/auth/login",
      );
    } finally {
      dispose();
      history.destroy?.();
      window.history.replaceState(null, "", "/");
    }
  });
});
