import { describe, expect, it } from "vitest";
import { DraftReferencePathSchema } from "@/modules/legal-documents/contracts/draft";

describe("referencias internas de minutas", () => {
  it.each(["/autos/documento/pagina/2", "/processos/123?pagina=2#fonte"])(
    "aceita caminho interno %s",
    (path) => expect(DraftReferencePathSchema.safeParse(path).success).toBe(true),
  );

  it.each([
    "//externo.example",
    "/\\externo.example",
    "/%2fexterno.example",
    "/%5cexterno.example",
    "/pagina%0aexterna",
    "https://externo.example",
    "javascript:alert(1)",
    "/pagina\nexterna",
  ])("rejeita referencia insegura %s", (path) => {
    expect(DraftReferencePathSchema.safeParse(path).success).toBe(false);
  });
});
