import { describe, expect, it } from "vitest";
import { InventarioSchema } from "@/modules/legal-process/components/InventoryTab";
import { inventarioTemEvidencia } from "@/modules/legal-process/components/inventory-integrity";
import {
  createUploadController,
  uploadDocumentWithProgress,
} from "@/modules/documents/services/multipart-upload";

describe("inventário e upload do piloto", () => {
  it("aceita os dois contadores de completude do servidor", () => {
    const resultado = InventarioSchema.parse({
      arquivos: [{ nome: "autos.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 }],
      paginas: { pendente: 0, processando: 0, pronta: 2, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 1,
        arquivos_total: 1,
        paginas_contabilizadas: 2,
        paginas_total: 2,
      },
    });

    expect(resultado.completude?.paginas_contabilizadas).toBe(2);
  });

  it("rejeita contagem negativa", () => {
    const resultado = InventarioSchema.safeParse({
      arquivos: [],
      paginas: { pendente: -1, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 0,
        arquivos_total: 0,
        paginas_contabilizadas: 0,
        paginas_total: 0,
      },
    });
    expect(resultado.success).toBe(false);
  });

  it("não trata uma resposta 0/0 sem arquivos ou páginas como evidência de completude", () => {
    const vazio = InventarioSchema.parse({
      arquivos: [],
      paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 0,
        arquivos_total: 0,
        paginas_contabilizadas: 0,
        paginas_total: 0,
      },
    });

    expect(inventarioTemEvidencia(vazio)).toBe(false);
  });

  it("reconhece contagem positiva como evidência sem afirmar legibilidade", () => {
    const processado = InventarioSchema.parse({
      arquivos: [{ nome: "autos.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 }],
      paginas: { pendente: 0, processando: 0, pronta: 1, falhou: 0, ilegivel: 0 },
      completude: {
        arquivos_contabilizados: 1,
        arquivos_total: 1,
        paginas_contabilizadas: 1,
        paginas_total: 1,
      },
    });

    expect(inventarioTemEvidencia(processado)).toBe(true);
  });

  it("não simula upload nem progresso sem sessão multipart da API", async () => {
    const snapshots: Array<{ percent: number; message?: string }> = [];
    const file = new File(["conteúdo sintético"], "autos.pdf", { type: "application/pdf" });

    await expect(
      uploadDocumentWithProgress(
        {
          file,
          name: "autos.pdf",
          category_id: "",
          client_id: "",
          process_id: "",
          description: "",
        },
        createUploadController(),
        (snapshot) => snapshots.push(snapshot),
      ),
    ).rejects.toMatchObject({ kind: "validation" });

    expect(snapshots).toHaveLength(0);
  });
});
