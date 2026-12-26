import { describe, expect, it } from "vitest";
import { ProcessDetailSchema, ProcessListResponseSchema } from "@/modules/legal-process/types";

const item = {
  id: "case-1",
  title: "Ação de cobrança",
  process_number: "0000001-00.2026.8.00.0001",
  court: "Tribunal de Justiça",
  court_branch: "1ª Vara",
  status: "active",
  priority: "high",
  created_at: "2026-01-01T00:00:00.000Z",
  client: { id: "client-1", name: "Cliente teste" },
};

describe("contrato da lista de casos", () => {
  it("aceita resposta em lista", () => {
    expect(ProcessListResponseSchema.parse([item])).toHaveLength(1);
  });

  it("aceita resposta paginada sem transformar total em dado de negócio", () => {
    expect(ProcessListResponseSchema.parse({ items: [item], total: 1 })).toEqual({
      items: [item],
      total: 1,
    });
  });

  it("rejeita linha sem identidade ou título", () => {
    expect(ProcessListResponseSchema.safeParse([{ ...item, id: undefined }]).success).toBe(false);
    expect(ProcessListResponseSchema.safeParse([{ ...item, title: undefined }]).success).toBe(
      false,
    );
  });

  it("aceita detalhes com campos opcionais do caso", () => {
    expect(
      ProcessDetailSchema.parse({
        ...item,
        client_id: "client-1",
        value: 1250.5,
        description: "Descrição sintética",
      }).value,
    ).toBe(1250.5);
  });
});
