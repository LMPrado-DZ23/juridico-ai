import { afterEach, describe, expect, it, vi } from "vitest";

const { apiRequestMock, apiBinaryRequestMock, signedBinaryRequestMock } = vi.hoisted(() => ({
  apiRequestMock: vi.fn(),
  apiBinaryRequestMock: vi.fn(),
  signedBinaryRequestMock: vi.fn(),
}));

vi.mock("../src/services/api-client", () => ({
  apiRequest: apiRequestMock,
  apiBinaryRequest: apiBinaryRequestMock,
  signedBinaryRequest: signedBinaryRequestMock,
  ApiClientError: class ApiClientError extends Error {
    constructor(
      readonly kind: string,
      message: string,
    ) {
      super(message);
    }
  },
}));
import {
  createUploadController,
  uploadDocumentWithProgress,
} from "@/modules/documents/services/multipart-upload";

afterEach(() => vi.clearAllMocks());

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

  it("falha fechada quando a sessão retomada pertence a outro processo", async () => {
    const processId = "00000000-0000-4000-8000-000000000001";
    const uploadId = "00000000-0000-4000-8000-000000000002";
    apiRequestMock.mockResolvedValueOnce({
      id: uploadId,
      document_id: "00000000-0000-4000-8000-000000000003",
      case_id: "00000000-0000-4000-8000-000000000004",
      state: "uploading",
      file_name: "autos.pdf",
      size_bytes: 1,
      total_parts: 1,
      expires_at: "2026-12-21T01:00:00Z",
      expiration: "2026-12-21T01:00:00Z",
      storage_backend: "local",
      part_size_bytes: 1024,
      protocolo: "dz23.multipart.v1",
      protocol: "dz23.multipart.v1",
      part_url_template: "https://example.test/uploads/{part_number}",
      parts: [],
    });

    await expect(
      uploadDocumentWithProgress(
        {
          file: new File(["x"], "autos.pdf", { type: "application/pdf" }),
          name: "autos.pdf",
          process_id: processId,
        },
        createUploadController(),
        () => undefined,
        { resumeUploadId: uploadId },
      ),
    ).rejects.toMatchObject({ kind: "validation" });

    expect(apiRequestMock).toHaveBeenCalledTimes(1);
    expect(apiBinaryRequestMock).not.toHaveBeenCalled();
    expect(signedBinaryRequestMock).not.toHaveBeenCalled();
  });
});
