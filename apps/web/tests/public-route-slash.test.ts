import { describe, expect, it } from "vitest";
import { isPublicRoute } from "../src/lib/public-route";

describe("rotas publicas com barra final", () => {
  it("reconhece paginas estaticas com ou sem barra", () => {
    for (const path of ["/privacidade", "/precos", "/planos", "/piloto", "/areas-juridicas"]) {
      expect(isPublicRoute(path)).toBe(true);
      expect(isPublicRoute(path + "/")).toBe(true);
    }
  });

  it("mantem rotas privadas e descendentes fora da lista publica", () => {
    for (const path of ["/processos/", "/configuracoes/", "/piloto/segredo/", "/precos/segredo"]) {
      expect(isPublicRoute(path)).toBe(false);
    }
  });
});
