import { afterEach, describe, expect, it, vi } from "vitest";
import {
  installHistorySessionValidation,
  installPageSessionValidation,
  SessionValidationError,
  showSessionValidationNotice,
  withSessionValidationTimeout,
} from "../src/services/history-session-cache";

afterEach(() => {
  document.body.style.visibility = "";
  document.getElementById("session-validation-notice")?.remove();
});

describe("W1 â€” revalidação acessível", () => {
  it("aguarda a validação e ignora resultado anterior ao pagehide", async () => {
    let blocker!: (args: {
      action: string;
      nextLocation: { pathname: string };
    }) => Promise<boolean>;
    let completeOld!: () => void;
    let completeNew!: () => void;
    const validate = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            completeOld = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            completeNew = resolve;
          }),
      );
    const unblock = vi.fn();
    const history = {
      block: (options: { blockerFn: typeof blocker }) => {
        blocker = options.blockerFn;
        return unblock;
      },
    };
    const failure = vi.fn();
    const dispose = installHistorySessionValidation(history as never, validate, failure);
    const pending = blocker({ action: "BACK", nextLocation: { pathname: "/processos" } });
    window.dispatchEvent(new Event("pagehide"));
    completeOld();
    await Promise.resolve();
    expect(document.body.style.visibility).toBe("hidden");
    const show = new Event("pageshow");
    Object.defineProperty(show, "persisted", { value: true });
    window.dispatchEvent(show);
    expect(validate).toHaveBeenCalledTimes(2);
    completeNew();
    await pending;
    await Promise.resolve();
    expect(document.body.style.visibility).toBe("");
    expect(failure).not.toHaveBeenCalled();
    dispose();
    expect(unblock).toHaveBeenCalledOnce();
  });
  it("mantém o conteúdo oculto em falha de rede e permite tentar novamente", async () => {
    let blocker!: (args: {
      action: string;
      nextLocation: { pathname: string };
    }) => Promise<boolean>;
    const history = {
      replace: vi.fn(),
      block: (options: { blockerFn: typeof blocker }) => {
        blocker = options.blockerFn;
        return () => {};
      },
    };
    const validate = vi
      .fn()
      .mockRejectedValueOnce(new SessionValidationError("network"))
      .mockResolvedValueOnce(undefined);
    let retry: (() => void) | undefined;
    const dispose = installHistorySessionValidation(history as never, validate, (reason, again) => {
      expect(reason).toBe("network");
      retry = again;
      showSessionValidationNotice(reason, again);
    });
    expect(
      await blocker({
        action: "BACK",
        nextLocation: { pathname: "/processos", href: "/processos", state: {} },
      } as never),
    ).toBe(true);
    expect(document.body.style.visibility).toBe("hidden");
    expect(document.querySelector('[role="alert"]')?.textContent).toContain("conexão");
    retry?.();
    await vi.waitFor(() => expect(document.body.style.visibility).toBe(""));
    expect(document.querySelector('[role="alert"]')).toBeNull();
    dispose();
  });

  it("mostra entrada acessível para sessão inválida", () => {
    showSessionValidationNotice("invalid");
    expect(document.querySelector('[role="alert"] a')?.getAttribute("href")).toBe("/auth/login");
  });

  it("oculta página em pagehide e só restaura após revalidar pageshow persistido", async () => {
    let complete!: () => void;
    const validate = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    );
    const dispose = installPageSessionValidation(validate, vi.fn());
    window.dispatchEvent(new Event("pagehide"));
    expect(document.body.style.visibility).toBe("hidden");
    const show = new Event("pageshow");
    Object.defineProperty(show, "persisted", { value: true });
    window.dispatchEvent(show);
    expect(validate).toHaveBeenCalledOnce();
    expect(document.body.style.visibility).toBe("hidden");
    complete();
    await vi.waitFor(() => expect(document.body.style.visibility).toBe(""));
    dispose();
  });
});

describe("Limites de revalidação", () => {
  it.each(["identidade", "perfil"])(
    "oferece recuperação acessível quando %s não responde",
    async (stage) => {
      vi.useFakeTimers();
      try {
        const validate = async () => {
          await withSessionValidationTimeout(
            stage === "identidade" ? new Promise<void>(() => {}) : Promise.resolve(),
          );
          await withSessionValidationTimeout(new Promise<void>(() => {}));
        };
        const history = {
          block: ({
            blockerFn,
          }: {
            blockerFn: (args: {
              action: string;
              nextLocation: { pathname: string };
            }) => Promise<boolean>;
          }) => {
            void blockerFn({ action: "BACK", nextLocation: { pathname: "/processos" } });
            return () => {};
          },
        };
        const dispose = installHistorySessionValidation(
          history as never,
          validate,
          showSessionValidationNotice,
        );
        await vi.advanceTimersByTimeAsync(8000);
        expect(document.body.style.visibility).toBe("hidden");
        expect(document.querySelector('[role="alert"] button')?.textContent).toBe(
          "Tentar novamente",
        );
        dispose();
      } finally {
        vi.useRealTimers();
      }
    },
  );
});
