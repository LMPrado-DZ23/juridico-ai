import { describe, expect, it } from "vitest";
import { parseAppSearch, stringifyAppSearch } from "../src/lib/parse-search";

describe("busca textual da ajuda", () => {
  it.each(["123", "true", "null", "1e3", "00123", "passkey"])("preserva o texto %s", (value) =>
    expect(parseAppSearch("?q=" + encodeURIComponent(value))).toMatchObject({ q: value }),
  );
  it("mantém parâmetros repetidos identificáveis para rejeição", () => {
    expect(parseAppSearch("?q=123&q=true")).toMatchObject({ q: ["123", "true"] });
  });
  it("preserva a interpretação padrão dos demais parâmetros", () => {
    expect(parseAppSearch("?page=2&active=true")).toMatchObject({ page: 2, active: true });
  });
  it.each(["123", "true", "null", "1e3", "texto com espaço"])(
    "preserva o texto na ida e volta programática %s",
    (q) => {
      expect(parseAppSearch(stringifyAppSearch({ q, page: 2 }))).toMatchObject({ q, page: 2 });
    },
  );
});
