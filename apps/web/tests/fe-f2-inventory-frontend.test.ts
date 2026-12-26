import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { InventarioSchema } from "@/modules/legal-process/components/InventoryTab";
import { inventarioTemEvidencia } from "@/modules/legal-process/components/inventory-integrity";

const componentPath = resolve(
  process.cwd(),
  "src/modules/legal-process/components/InventoryTab.tsx",
);
const componentSource = readFileSync(componentPath, "utf8");

const inventarioVazio = {
  arquivos: [],
  paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
  completude: {
    arquivos_contabilizados: 0,
    arquivos_total: 0,
    paginas_contabilizadas: 0,
    paginas_total: 0,
  },
};

describe("F2-01 inventário frontend", () => {
  it("valida exatamente o contrato FastAPI atual com os contadores separados", () => {
    const resposta = InventarioSchema.parse({
      arquivos: [{ nome: "peticao.pdf", aceito: 1, enumerado: 1, falhou: 0, ilegivel: 0 }],
      paginas: { pendente: 0, processando: 1, pronta: 2, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 1,
        arquivos_total: 1,
        paginas_contabilizadas: 2,
        paginas_total: 3,
      },
    });

    expect(resposta.completude.arquivos_contabilizados).toBe(1);
    expect(resposta.completude.paginas_contabilizadas).toBe(2);
    expect(() => InventarioSchema.parse({ ...inventarioVazio, completude: undefined })).toThrow();
    expect(() =>
      InventarioSchema.parse({
        ...inventarioVazio,
        arquivos: [{ nome: "peticao.pdf", aceito: null, enumerado: 0, falhou: 0, ilegivel: 0 }],
      }),
    ).toThrow();
  });

  it("consulta somente o endpoint existente e não inventa fallback de upload ou contagem", () => {
    expect(componentSource).toContain("/api/v1/casos/${processId}/inventario");
    expect(componentSource).toContain("retry: false");
    expect(componentSource).not.toContain("useState");
    expect(componentSource).not.toContain("Selecionar arquivo");
    expect(componentSource).not.toContain("Enviar arquivo");
    expect(componentSource).not.toMatch(/\?\?\s*0/);
  });

  it("mantém estados de loading, vazio, erro, 403, offline e indisponível", () => {
    expect(componentSource).toContain("Consultando inventário");
    expect(componentSource).toContain("Inventário vazio");
    expect(componentSource).toContain("Acesso ao inventário não permitido");
    expect(componentSource).toContain("Sem conexão com o serviço de inventário");
    expect(componentSource).toContain("Inventário indisponível");
    expect(componentSource).toContain("Resposta de inventário inválida");
    expect(componentSource).toContain('role="alert"');
    expect(componentSource).toContain('role="status"');
  });

  it("não trata 0/0 como prova de processamento completo", () => {
    expect(componentSource).toMatch(/Isso\s+não\s+prova que os autos foram processados\./);
    expect(componentSource).toContain("inventarioTemEvidencia(data)");
    expect(inventarioTemEvidencia(inventarioVazio)).toBe(false);
    expect(componentSource).toContain("Nenhuma contagem foi exibida.");
    expect(componentSource).toContain("Os dados anteriores foram ocultados.");
  });

  it("mantém autos incompletos enquanto arquivo ou página não estiver contabilizado", () => {
    expect(componentSource).toContain("arquivosSemContabilizar");
    expect(componentSource).toContain("paginasSemContabilizar");
    expect(componentSource).toContain("arquivo(s) ainda não");
    expect(componentSource).toContain("página(s) ainda não");
  });

  it("renderiza contadores independentes e estados de página sem preencher ausências", () => {
    expect(componentSource).toContain('aria-label="Contadores separados de completude"');
    expect(componentSource).toContain("data.completude.arquivos_contabilizados");
    expect(componentSource).toContain("data.completude.paginas_contabilizadas");
    expect(componentSource).toContain("data.paginas.pendente");
    expect(componentSource).toContain("data.paginas.processando");
    expect(componentSource).toContain("data.paginas.pronta");
    expect(componentSource).toContain("data.paginas.falhou");
    expect(componentSource).toContain("data.paginas.ilegivel");
  });
});
