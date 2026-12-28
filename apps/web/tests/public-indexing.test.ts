import { describe, expect, it } from "vitest";
import { isIndexablePublicPath, protectIndexing } from "../src/lib/public-indexing";

describe("diretrizes de indexação", () => {
  it("permite somente rotas públicas explicitamente listadas", () => {
    for (const path of ["/", "/ajuda", "/areas-juridicas", "/planos/", "/privacidade", "/termos"]) {
      expect(isIndexablePublicPath(path)).toBe(true);
    }
    for (const path of ["/dashboard", "/auth/login", "/planos/privado", "/%70lanos", "/novo"])
      expect(isIndexablePublicPath(path)).toBe(false);
  });

  it("impede indexação de rotas privadas, erros e requisições de escrita", async () => {
    for (const [path, method, status] of [
      ["/dashboard", "GET", 200],
      ["/planos", "GET", 404],
      ["/", "POST", 200],
    ] as const) {
      const response = protectIndexing(
        new Request(`https://example.test${path}`, { method }),
        new Response("conteúdo", { status, headers: { "X-Test": "preservado" } }),
      );
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(response.headers.get("X-Test")).toBe("preservado");
      expect(await response.text()).toBe("conteúdo");
    }
  });

  it("preserva a resposta pública bem-sucedida", () => {
    const response = new Response("público");
    expect(protectIndexing(new Request("https://example.test/planos?origem=teste"), response)).toBe(
      response,
    );
  });
});
