import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const sw = readFileSync(resolve(process.cwd(), "public/sw.js"), "utf8").replace(/\r\n/g, "\n");
const root = readFileSync(resolve(process.cwd(), "src/routes/__root.tsx"), "utf8").replace(
  /\r\n/g,
  "\n",
);

describe("F1-10 — fronteira de cache e sessão privada", () => {
  it("não intercepta APIs nem requisições autenticadas no service worker", () => {
    type Event = { request: Request; respondWith: ReturnType<typeof vi.fn> };
    let fetchHandler: ((event: Event) => void) | undefined;
    runInNewContext(sw, {
      self: {
        location: { origin: "https://app.test" },
        addEventListener: (name: string, handler: (event: Event) => void) => {
          if (name === "fetch") fetchHandler = handler;
        },
      },
      URL,
    });
    expect(fetchHandler).toBeDefined();
    for (const request of [
      new Request("https://app.test/api/v1/casos", { credentials: "include" }),
      new Request("https://app.test/manifest.json", { headers: { Authorization: "Bearer teste" } }),
      new Request("https://app.test/manifest.json", { headers: { Range: "bytes=0-10" } }),
      new Request("https://app.test/manifest.json", { method: "POST" }),
      new Request("https://outro.test/manifest.json"),
    ]) {
      const respondWith = vi.fn();
      fetchHandler?.({ request, respondWith });
      expect(respondWith).not.toHaveBeenCalled();
    }
  });

  it("não registra identificadores ou e-mail no listener global de autenticação", () => {
    expect(root).not.toMatch(/session\?\.user\?\.email/);
    expect(root).not.toMatch(/session\?\.user\?\.id/);
    expect(root).toMatch(/removeQueries\(\{\s*predicate:/);
  });
});
