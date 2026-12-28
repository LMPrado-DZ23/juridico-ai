import { describe, expect, it } from "vitest";
import { validCnj, validCnpj } from "@/modules/jurisprudence/contracts/diligencia-identifiers";

describe("identificadores de diligência", () => {
  it("valida o módulo 97 com o DD na posição original e zeros à esquerda", () => {
    expect(validCnj("00000011920248090001")).toBe(true);
    expect(validCnj("12345679020248090001")).toBe(true);
    expect(validCnj("12345679120248090001")).toBe(false);
    expect(validCnj("1234567-90.2024.8.09.0001")).toBe(false);
    expect(validCnj("00000000000000000000")).toBe(false);
    expect(validCnj("1234567902024809000A")).toBe(false);
  });

  it("valida CNPJ numérico e o exemplo alfanumérico da Receita Federal", () => {
    expect(validCnpj("11222333000181")).toBe(true);
    expect(validCnpj("12ABC34501DE35")).toBe(true);
    expect(validCnpj("12ABC34501DE34")).toBe(false);
    expect(validCnpj("12ABC34501DE45")).toBe(false);
    expect(validCnpj("00000000000000")).toBe(false);
    expect(validCnpj("11111111111111")).toBe(false);
  });

  it("recusa entradas fora da forma normalizada", () => {
    for (const value of [
      "",
      "12.ABC.345/01DE-35",
      "12abc34501de35",
      "12ABC34501DE3A",
      " 12ABC34501DE35",
    ]) {
      expect(validCnpj(value)).toBe(false);
    }
    for (const value of ["", " 12345679020248090001", "123456790202480900010"]) {
      expect(validCnj(value)).toBe(false);
    }
  });
});
