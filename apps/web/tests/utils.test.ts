import { describe, expect, it } from "vitest";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

describe("utilitários compartilhados", () => {
  it("combina classes Tailwind sem manter conflito", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("formata valores em reais", () => {
    expect(formatCurrency(1234.5).replace(/\u00a0/g, " ")).toBe("R$ 1.234,50");
  });

  it("formata datas no locale pt-BR", () => {
    expect(formatDate(new Date("2026-01-02T12:00:00Z"))).toBe("02/01/2026");
  });
});
