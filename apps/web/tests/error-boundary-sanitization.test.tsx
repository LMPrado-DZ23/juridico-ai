import { afterEach, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErrorBoundary } from "../src/components/feedback/ErrorBoundary";
import { reportLovableError } from "../src/lib/lovable-error-reporting";

afterEach(() => {
  delete window.__lovableEvents;
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

it("descarta mensagem, stack, query, identidade e contexto na telemetria", () => {
  const capture = vi.fn();
  window.__lovableEvents = { captureException: capture };
  window.history.replaceState(null, "", "/processos/segredo?token=segredo-query");
  const error = new Error("segredo-mensagem");
  error.stack = "segredo-stack";
  reportLovableError(error, {
    boundary: "segredo-boundary",
    extra: { identity: "segredo-identidade", error },
    route: "segredo-rota",
  });
  expect(capture).toHaveBeenCalledExactlyOnceWith(
    "Application boundary error",
    { source: "react_error_boundary", boundary: "custom_error_boundary" },
    { mechanism: "react_error_boundary", handled: false, severity: "error" },
  );
});

it("mantém fallback e não envia detalhes mesmo quando a telemetria falha", () => {
  const capture = vi.fn(() => {
    throw new Error("segredo-telemetria");
  });
  window.__lovableEvents = { captureException: capture };
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const error = new Error("segredo-mensagem");
  error.stack = "segredo-stack";
  const boundary = new ErrorBoundary({ children: null, name: "segredo-nome" });
  expect(() => boundary.componentDidCatch(error)).not.toThrow();
  expect(JSON.stringify(log.mock.calls)).not.toContain("segredo");
  expect(JSON.stringify(capture.mock.calls)).not.toContain("segredo");
  boundary.state = { error };
  const html = renderToStaticMarkup(boundary.render());
  expect(html).toContain("Tentar novamente");
  expect(html).not.toContain("segredo");
});

it("fornece erro genérico ao fallback customizado", () => {
  const fallback = vi.fn((error: Error) => React.createElement("p", null, error.message));
  const boundary = new ErrorBoundary({ children: null, fallback });
  boundary.state = { error: new Error("segredo") };
  expect(renderToStaticMarkup(boundary.render())).not.toContain("segredo");
  expect(fallback).toHaveBeenCalledOnce();
  expect(fallback.mock.calls[0]?.[0]?.stack).toBeUndefined();
});
