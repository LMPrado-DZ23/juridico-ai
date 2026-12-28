// @vitest-environment node
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

it("não intercepta APIs, outras origens ou recursos privados no service worker", () => {
  const handlers: Record<string, (event: unknown) => void> = {};
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: {
      location: { origin: "https://app.test" },
      addEventListener: (name: string, fn: (event: unknown) => void) => {
        handlers[name] = fn;
      },
    },
    URL,
  });
  const fetchHandler = handlers.fetch;
  if (!fetchHandler) throw new Error("Handler de fetch ausente");
  for (const url of [
    "https://app.test/api/processos",
    "https://app.test/privado",
    "https://example.test/file",
  ]) {
    const respondWith = vi.fn();
    fetchHandler({
      request: {
        method: "GET",
        url,
        mode: "cors",
        headers: new Headers(),
        credentials: "same-origin",
      },
      respondWith,
    });
    expect(respondWith).not.toHaveBeenCalled();
  }
});
