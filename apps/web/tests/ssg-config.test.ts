import { describe, expect, it } from "vitest";
import paginas from "../ssg-pages.json";
import { isPublicRoute } from "../src/lib/public-route";

describe("lista de pré-renderização", () => {
  it("contém apenas caminhos públicos canônicos e únicos", () => {
    expect(new Set(paginas).size).toBe(paginas.length);
    for (const pagina of paginas) {
      expect(pagina).toMatch(/^\/(?:[a-z0-9-]+)?$/);
      expect(isPublicRoute(pagina)).toBe(true);
    }
    expect(paginas).toContain("/");
  });

  it("exclui autenticação, áreas privadas e redirecionamentos", () => {
    for (const caminho of [
      "/auth",
      "/auth/login",
      "/auth/google-callback",
      "/dashboard",
      "/processos",
      "/configuracoes",
      "/planos",
      "/precos?token=teste",
      "/ajuda/privado",
    ]) {
      expect(paginas).not.toContain(caminho);
    }
  });
});
