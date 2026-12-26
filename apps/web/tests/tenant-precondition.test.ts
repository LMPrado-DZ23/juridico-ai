import { describe, expect, it } from "vitest";
import { tenantPrecondition } from "@/services/tenant-precondition";

describe("precondição de empresa", () => {
  it("envia o contexto esperado sem conceder autoridade", () => {
    expect(tenantPrecondition("empresa-a")).toEqual({ "X-Expected-Company-Id": "empresa-a" });
  });
  it.each(["", " ", "empresa\r\nX-Injetado: 1", "../outra", "a".repeat(129)])(
    "rejeita identificador inválido antes do transporte",
    (id) => expect(() => tenantPrecondition(id)).toThrow(),
  );
});
