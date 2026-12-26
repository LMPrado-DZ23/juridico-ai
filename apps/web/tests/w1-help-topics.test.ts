import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { helpTopics, normalizeHelpSearch, searchHelpTopics } from "../src/lib/help-topics";

describe("central pública de ajuda", () => {
  it("cobre as nove telas previstas e os temas de orientação", () => {
    expect(helpTopics.filter((topic) => topic.category === "Telas do piloto")).toHaveLength(9);
    expect(new Set(helpTopics.map((topic) => topic.id)).size).toBe(helpTopics.length);
    expect(helpTopics.some((topic) => topic.category === "Primeiros passos")).toBe(true);
    expect(helpTopics.some((topic) => topic.category === "Perguntas frequentes")).toBe(true);
    expect(helpTopics.some((topic) => topic.category === "Segurança e LGPD")).toBe(true);
  });

  it("ignora acentos, maiúsculas e espaços extras", () => {
    expect(normalizeHelpSearch("  CITAÇÕES  ")).toBe("citacoes");
    expect(searchHelpTopics("  APROVACAO ").map((topic) => topic.id)).toContain("aprovacao");
    expect(searchHelpTopics("seguranca LGPD").map((topic) => topic.id)).toContain("sigilo");
  });

  it("exibe todos os tópicos para busca vazia e nenhum para termos desconhecidos", () => {
    expect(searchHelpTopics("  ")).toHaveLength(helpTopics.length);
    expect(searchHelpTopics("xyzsemresposta")).toEqual([]);
  });

  it("restringe os destinos a páginas públicas existentes", () => {
    const routes = new Set(["/demo", "/piloto", "/precos", "/privacidade", "/termos"]);
    expect(helpTopics.every((topic) => !topic.link || routes.has(topic.link))).toBe(true);
    for (const topic of helpTopics) {
      if (topic.link) {
        expect(existsSync(resolve(process.cwd(), "src/routes", `${topic.link.slice(1)}.tsx`))).toBe(
          true,
        );
      }
    }
  });
});
