// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  installHistorySessionValidation,
  SessionValidationError,
  showSessionValidationNotice,
} from "../src/services/history-session-cache";

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  dispose = undefined;
});

it.each([
  ["PUSH", "push"],
  ["REPLACE", "replace"],
  ["BACK", "replace"],
])("retoma %s somente após nova validação bem-sucedida", async (action, method) => {
  type History = Parameters<typeof installHistorySessionValidation>[0];
  let blocker: (event: { action: string; nextLocation: object }) => Promise<boolean>;
  const history = {
    block: vi.fn(({ blockerFn }: { blockerFn: typeof blocker }) => {
      blocker = blockerFn;
      return vi.fn();
    }),
    push: vi.fn(),
    replace: vi.fn(),
  };
  const validate = vi
    .fn()
    .mockRejectedValueOnce(new SessionValidationError("network"))
    .mockResolvedValueOnce(undefined);
  dispose = installHistorySessionValidation(
    history as unknown as History,
    validate,
    (reason, retry) => {
      showSessionValidationNotice(reason, retry);
    },
  );
  const state = { source: "teste" };
  const nextLocation = {
    pathname: "/portal-cliente/processos",
    href: "/portal-cliente/processos?pagina=2",
    state,
  };
  expect(await blocker!({ action, nextLocation })).toBe(true);
  expect(document.body.hasAttribute("data-session-validation")).toBe(true);
  expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível confirmar sua sessão");
  expect(history.push).not.toHaveBeenCalled();
  expect(history.replace).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
  await vi.waitFor(() =>
    expect(history[method as "push" | "replace"]).toHaveBeenCalledWith(nextLocation.href, state, {
      ignoreBlocker: true,
    }),
  );
  expect(validate).toHaveBeenCalledTimes(2);
  expect(validate).toHaveBeenLastCalledWith(nextLocation.pathname);
  expect(document.body.hasAttribute("data-session-validation")).toBe(false);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(history[method === "push" ? "replace" : "push"]).not.toHaveBeenCalled();
});
