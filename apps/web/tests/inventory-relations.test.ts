import { describe, expect, it } from "vitest";
import { InventarioSchema } from "@/modules/legal-process/components/InventoryTab";

const base = {
  arquivos: [{ nome: "autos.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 }],
  paginas: { pendente: 0, processando: 0, pronta: 2, falhou: 0, ilegivel: 0 },
  completude: {
    arquivos_contabilizados: 1,
    arquivos_total: 1,
    paginas_contabilizadas: 2,
    paginas_total: 2,
  },
};

describe("relações do inventário", () => {
  it.each([
    [
      "dois estados para o mesmo arquivo",
      {
        ...base,
        arquivos: [{ ...base.arquivos[0], aceito: 1 }],
      },
    ],
    [
      "estado de arquivo ausente",
      {
        ...base,
        arquivos: [{ ...base.arquivos[0], enumerado: 0 }],
      },
    ],
    [
      "total de arquivos diferente da lista",
      {
        ...base,
        completude: { ...base.completude, arquivos_total: 2 },
      },
    ],
    [
      "total de páginas diferente dos estados",
      {
        ...base,
        completude: { ...base.completude, paginas_total: 3 },
      },
    ],
    [
      "páginas contabilizadas incluindo pendentes",
      {
        ...base,
        paginas: { ...base.paginas, pronta: 1, pendente: 1 },
      },
    ],
    [
      "arquivo contabilizado sem páginas terminais",
      {
        ...base,
        paginas: { ...base.paginas, pronta: 0, pendente: 2 },
        completude: { ...base.completude, paginas_contabilizadas: 0 },
      },
    ],
    [
      "arquivo falho fora da contagem",
      {
        ...base,
        arquivos: [{ ...base.arquivos[0], enumerado: 0, falhou: 1 }],
        completude: { ...base.completude, arquivos_contabilizados: 0 },
      },
    ],
    [
      "páginas sem arquivos",
      {
        ...base,
        arquivos: [],
        completude: { ...base.completude, arquivos_contabilizados: 0, arquivos_total: 0 },
      },
    ],
  ])("rejeita %s", (_descricao, resposta) => {
    expect(InventarioSchema.safeParse(resposta).success).toBe(false);
  });

  it("aceita páginas prontas, falhas e ilegíveis como contabilizadas", () => {
    expect(
      InventarioSchema.safeParse({
        ...base,
        paginas: { pendente: 0, processando: 0, pronta: 1, falhou: 1, ilegivel: 1 },
        completude: { ...base.completude, paginas_contabilizadas: 3, paginas_total: 3 },
      }).success,
    ).toBe(true);
  });

  it("aceita arquivo enumerado com páginas pendentes ainda não contabilizado", () => {
    expect(
      InventarioSchema.safeParse({
        ...base,
        paginas: { ...base.paginas, pronta: 1, processando: 1 },
        completude: { ...base.completude, arquivos_contabilizados: 0, paginas_contabilizadas: 1 },
      }).success,
    ).toBe(true);
  });

  it("aceita arquivo falho contabilizado sem páginas", () => {
    expect(
      InventarioSchema.safeParse({
        arquivos: [{ nome: "autos.pdf", aceito: 0, enumerado: 0, falhou: 1, ilegivel: 0 }],
        paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
        completude: {
          arquivos_contabilizados: 1,
          arquivos_total: 1,
          paginas_contabilizadas: 0,
          paginas_total: 0,
        },
      }).success,
    ).toBe(true);
  });
});
