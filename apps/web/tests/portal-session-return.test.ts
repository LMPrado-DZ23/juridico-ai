// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent } from "@testing-library/react";
import { getRouter } from "../src/router";
import {
  rememberLoginDestination,
  takeLoginDestination,
} from "../src/services/auth/login-destination";

const mocks = vi.hoisted(() => ({
  block: vi.fn(),
  navigate: vi.fn(),
  getSession: vi.fn(),
  invalidate: vi.fn(),
  disposers: [] as Array<() => void>,
}));
vi.mock("@tanstack/react-router", () => ({
  createRouter: () => ({ history: { block: mocks.block }, navigate: mocks.navigate }),
}));
vi.mock("../src/routeTree.gen", () => ({ routeTree: {} }));
vi.mock("../src/services/query-client", () => ({
  createQueryClient: () => ({ getQueryData: vi.fn(), setQueryData: vi.fn() }),
}));
vi.mock("../src/integrations/supabase/client", () => ({
  legacySessionSignal: () => signal,
  supabase: { auth: { getSession: mocks.getSession } },
}));
const signal = new AbortController().signal;
vi.mock("../src/services/auth/legacy-session", () => ({
  LEGACY_SESSION_INVALIDATED: "test:invalidated",
  invalidateLegacySession: mocks.invalidate,
}));
vi.mock("../src/services/history-session-cache", async (original) => {
  const actual = await original<typeof import("../src/services/history-session-cache")>();
  return {
    ...actual,
    installHistorySessionValidation: (
      ...args: Parameters<typeof actual.installHistorySessionValidation>
    ) => {
      const dispose = actual.installHistorySessionValidation(...args);
      mocks.disposers.push(dispose);
      return dispose;
    },
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.block.mockReturnValue(() => {});
  mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
  rememberLoginDestination(undefined);
});
afterEach(() => {
  for (const dispose of mocks.disposers.splice(0)) dispose();
  rememberLoginDestination(undefined);
});

it.each([
  ["/portal-cliente/notificacoes", "/portal-cliente/notificacoes"],
  ["/portal-cliente/externo", "/dashboard"],
])("retém somente destino permitido ao entrar após bloqueio de %s", async (path, expected) => {
  getRouter();
  const block = mocks.block.mock.calls[0]![0].blockerFn as (event: unknown) => Promise<boolean>;
  expect(await block({ action: "PUSH", nextLocation: { pathname: path } })).toBe(true);
  await vi.waitFor(() => expect(document.getElementById("session-validation-notice")).toBeTruthy());
  const link = document.querySelector<HTMLAnchorElement>("#session-validation-notice a")!;
  expect(link.getAttribute("href")).toBe("/auth/login");
  fireEvent.click(link);
  expect(mocks.navigate).toHaveBeenCalledWith({ to: "/auth/login", replace: true });
  expect(takeLoginDestination()).toBe(expected);
  // A navegação pública continua passando pelo bloqueador normal.
  expect(await block({ action: "REPLACE", nextLocation: { pathname: "/auth/login" } })).toBe(false);
  expect(document.getElementById("session-validation-notice")).toBeNull();
  expect(mocks.getSession).toHaveBeenCalledTimes(2);
});
