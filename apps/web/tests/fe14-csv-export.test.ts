import { describe, expect, it } from "vitest";
import { downloadCsv, escapeCsvValue } from "@/lib/csv";

describe("FE-14 exportação CSV", () => {
  it("escapa delimitadores, aspas e quebras de linha", () => {
    expect(escapeCsvValue("Silva; & Associados")).toBe('"Silva; & Associados"');
    expect(escapeCsvValue('"cliente"')).toBe('"""cliente"""');
    expect(escapeCsvValue("linha 1\nlinha 2")).toBe('"linha 1\nlinha 2"');
    expect(escapeCsvValue(null)).toBe("");
  });

  it("não inicia download para dataset sem registros", () => {
    expect(downloadCsv("vazio.csv", [["Nome"]])).toBe(false);
  });
});
