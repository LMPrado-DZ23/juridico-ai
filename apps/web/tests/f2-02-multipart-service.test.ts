import { describe, expect, it } from "vitest";
import {
  createUploadController,
  uploadDocumentWithProgress,
} from "@/modules/documents/services/multipart-upload";

describe("serviço multipart F2-02", () => {
  it("cancela o AbortSignal e não retoma após cancelamento", () => {
    const controller = createUploadController();
    expect(controller.signal.aborted).toBe(false);
    controller.cancel();
    expect(controller.signal.aborted).toBe(true);
    expect(controller.isCancelled).toBe(true);
    controller.resume();
    expect(controller.isPaused).toBe(false);
  });

  it("rejeita metadados ainda não contratados antes de qualquer requisição", async () => {
    const file = new File(["conteúdo sintético"], "autos.pdf", { type: "application/pdf" });
    await expect(
      uploadDocumentWithProgress(
        {
          file,
          name: "autos.pdf",
          process_id: "00000000-0000-0000-0000-000000000001",
          category_id: "categoria-sintetica",
        },
        createUploadController(),
        () => undefined,
      ),
    ).rejects.toMatchObject({ kind: "validation" });
  });

  it("não inicia uma sessão sem processo autorizado", async () => {
    const file = new File(["conteúdo sintético"], "autos.pdf", { type: "application/pdf" });
    await expect(
      uploadDocumentWithProgress(
        { file, name: "autos.pdf" },
        createUploadController(),
        () => undefined,
      ),
    ).rejects.toMatchObject({ kind: "validation" });
  });
});
