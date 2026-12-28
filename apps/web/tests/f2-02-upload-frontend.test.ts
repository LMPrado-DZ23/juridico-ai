import { beforeEach, describe, expect, it, vi } from "vitest";

const apiRequestMock = vi.hoisted(() => vi.fn());
const getSessionMock = vi.hoisted(() =>
  vi
    .fn()
    .mockResolvedValue({ data: { session: { access_token: "access-token-test" } }, error: null }),
);

vi.mock("@/services/api-client", () => ({
  apiRequest: apiRequestMock,
  ApiClientError: class ApiClientError extends Error {
    readonly name = "ApiClientError";

    constructor(
      readonly kind: string,
      message: string,
      readonly status?: number,
      readonly retryAfter?: string,
      readonly cause?: unknown,
    ) {
      super(message);
    }
  },
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: getSessionMock } },
}));

import {
  createUploadController,
  UPLOAD_PART_BYTES,
  uploadDocumentWithProgress,
} from "@/modules/documents/services/multipart-upload";

const UPLOAD_ID = "11111111-1111-4111-8111-111111111111";
const DOCUMENT_ID = "22222222-2222-4222-8222-222222222222";
const PROCESS_ID = "33333333-3333-4333-8333-333333333333";
const PART_SHA = "a".repeat(64);

function response(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

describe("F2-02 — upload multipart frontend", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    apiRequestMock.mockReset();
    getSessionMock.mockResolvedValue({
      data: { session: { access_token: "access-token-test" } },
      error: null,
    });
  });

  it("mantém pausa, retomada e cancelamento abortável", async () => {
    const controller = createUploadController();
    controller.pause();
    const paused = controller.waitWhilePaused();
    controller.resume();
    await expect(paused).resolves.toBeUndefined();

    controller.pause();
    const cancelled = controller.waitWhilePaused();
    controller.cancel();
    await expect(cancelled).rejects.toMatchObject({ name: "AbortError" });
    expect(controller.isCancelled).toBe(true);
  });

  it("executa sessão, partes e finalização com idempotência e contrato tipado", async () => {
    const file = new File([new Uint8Array(2048)], "peticao.pdf", { type: "application/pdf" });
    const controller = createUploadController();
    const snapshots: string[] = [];
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      response({
        upload_id: UPLOAD_ID,
        part_number: 1,
        size_bytes: 1024,
        sha256: PART_SHA,
        already_present: false,
      }),
    );
    apiRequestMock.mockImplementation(async (path: string) => {
      if (path.endsWith("/uploads")) {
        return {
          id: UPLOAD_ID,
          document_id: DOCUMENT_ID,
          state: "initiated",
          file_name: file.name,
          size_bytes: file.size,
          total_parts: 2,
          expires_at: "2026-12-18T12:00:00Z",
          part_url_template: "/api/v1/uploads/{upload_id}/parts/{part_number}",
        };
      }
      return {
        upload_id: UPLOAD_ID,
        document_id: DOCUMENT_ID,
        state: "completed",
        server_sha256: PART_SHA,
        size_bytes: file.size,
      };
    });

    const result = await uploadDocumentWithProgress(
      { file, name: file.name, process_id: PROCESS_ID },
      controller,
      (snapshot) => snapshots.push(snapshot.phase),
      { idempotencyKey: "f2-02-frontend-idempotency-01", partSizeBytes: 1024 },
    );

    expect(result).toEqual({
      uploadId: UPLOAD_ID,
      documentId: DOCUMENT_ID,
      resumable: true,
      serverSha256: PART_SHA,
      sizeBytes: file.size,
    });
    expect(apiRequestMock).toHaveBeenCalledTimes(2);
    expect(apiRequestMock.mock.calls[0]?.[0]).toBe(`/api/v1/casos/${PROCESS_ID}/uploads`);
    expect(apiRequestMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      headers: { "Idempotency-Key": "f2-02-frontend-idempotency-01" },
      body: { file_name: file.name, size_bytes: file.size, total_parts: 2 },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      fetchMock.mock.calls.every(([url, init]) => {
        const headers = new Headers(init?.headers);
        return (
          String(url).includes(`/api/v1/uploads/${UPLOAD_ID}/parts/`) &&
          !String(url).includes("storage") &&
          init?.method === "PUT" &&
          headers.get("Authorization") === "Bearer access-token-test"
        );
      }),
    ).toBe(true);
    expect(snapshots).toEqual([
      "preparing",
      "uploading",
      "uploading",
      "uploading",
      "saving",
      "done",
    ]);
  });

  it("não inicia sessão sem processo autenticado no escopo da API", async () => {
    const controller = createUploadController();
    await expect(
      uploadDocumentWithProgress(
        { file: new File(["conteúdo"], "peticao.pdf"), name: "peticao.pdf" },
        controller,
        () => undefined,
      ),
    ).rejects.toMatchObject({ kind: "validation" });
    expect(apiRequestMock).not.toHaveBeenCalled();
    expect(UPLOAD_PART_BYTES).toBe(8 * 1024 * 1024);
  });
});
