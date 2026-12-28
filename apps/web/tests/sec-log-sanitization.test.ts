import { afterEach, describe, expect, it, vi } from "vitest";
import { ConsoleLogger, sanitizeLogContext } from "../src/services/logger/console-logger";
import { ServerLogger } from "../src/services/logger";
import { installGlobalErrorHandlers } from "../src/services/errors/global-handler";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("SEC-LOG", () => {
  it("descarta mensagens, escopos e contextos livres nos dois destinos", () => {
    const spies = [
      vi.spyOn(console, "debug").mockImplementation(() => {}),
      vi.spyOn(console, "log").mockImplementation(() => {}),
      vi.spyOn(console, "error").mockImplementation(() => {}),
      vi.spyOn(console, "warn").mockImplementation(() => {}),
      vi.spyOn(console, "info").mockImplementation(() => {}),
    ];
    const secret = "pessoa@example.com token=segredo";
    for (const logger of [new ConsoleLogger(secret), new ServerLogger(secret)]) {
      logger.debug(secret, { email: secret, error: new Error(secret), nested: { token: secret } });
      logger.info("Password reset email sent", { email: secret });
      logger.warn(secret, { status: secret });
      logger.error(secret, { reason: secret });
    }
    const output = JSON.stringify(spies.map((spy) => spy.mock.calls));
    expect(output).not.toContain(secret);
    expect(output).not.toContain("segredo");
    expect(output).toContain("Password reset email sent");
    expect(output).toContain("Application event");
  });

  it("permite somente campos restritos e valida valores", () => {
    expect(sanitizeLogContext({ status: 403, boundary: "window_onerror", email: "x" })).toEqual({
      status: 403,
      boundary: "window_onerror",
    });
    expect(sanitizeLogContext({ status: 12345678, boundary: "token=secret" })).toEqual({});
  });

  it("não registra detalhes de erros globais ou rejeições", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    const fakeWindow = { onerror: null, onunhandledrejection: null };
    vi.stubGlobal("window", fakeWindow);
    installGlobalErrorHandlers();
    const handlers = fakeWindow as unknown as {
      onerror: (...args: unknown[]) => unknown;
      onunhandledrejection: (event: unknown) => unknown;
    };
    const secret = "pessoa@example.com";
    expect(handlers.onerror(secret, secret, 1, 2, new Error(secret))).toBe(false);
    handlers.onunhandledrejection({ reason: new Error(secret) });
    expect(JSON.stringify([...error.mock.calls, ...log.mock.calls])).not.toContain(secret);
    expect(error.mock.calls.length + log.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
