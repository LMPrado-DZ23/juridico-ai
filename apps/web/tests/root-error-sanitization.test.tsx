import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const router = vi.hoisted(() => ({ invalidate: vi.fn() }));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useRouter: () => router,
}));

import { ErrorComponent } from "../src/routes/__root";

afterEach(() => {
  cleanup();
  delete window.__lovableEvents;
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it("oculta erro, stack, rota e query e envia apenas telemetria sanitizada", () => {
  window.history.replaceState(null, "", "/segredo-rota?token=segredo-query");
  const capture = vi.fn();
  window.__lovableEvents = { captureException: capture };
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const error = new Error("segredo-mensagem");
  error.stack = "segredo-stack";
  const reset = vi.fn();
  const { container } = render(<ErrorComponent error={error} reset={reset} />);

  expect(container.textContent).toContain("A página não pôde ser carregada");
  expect(container.innerHTML).not.toContain("segredo");
  expect(capture).toHaveBeenCalledExactlyOnceWith(
    "Application boundary error",
    { source: "react_error_boundary", boundary: "tanstack_root_error_component" },
    { mechanism: "react_error_boundary", handled: false, severity: "error" },
  );
  expect(log).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
  expect(router.invalidate).toHaveBeenCalledOnce();
  expect(reset).toHaveBeenCalledOnce();
});

it("permite reset mesmo quando a telemetria falha", () => {
  window.__lovableEvents = {
    captureException: () => {
      throw new Error("segredo");
    },
  };
  const reset = vi.fn();
  render(<ErrorComponent error={new Error("segredo")} reset={reset} />);
  fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
  expect(reset).toHaveBeenCalledOnce();
});
