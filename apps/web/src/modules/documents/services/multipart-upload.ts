import { z } from "zod";
import {
  apiBinaryRequest,
  apiRequest,
  signedBinaryRequest,
  ApiClientError,
} from "@/services/api-client";
import type { DocumentUploadData } from "../types";

export const PROVISIONAL_LIMITS = {
  maxFileBytes: 2 * 1024 * 1024 * 1024,
  maxProcessBytes: 20 * 1024 * 1024 * 1024,
  maxFilesPerProcess: 500,
  maxPagesPerProcess: 20000,
  validatedByRq17: false,
} as const;
export const PILOT_EXTENSIONS = ["pdf", "pdfa", "tif", "tiff", "jpg", "jpeg", "png", "zip"];
export const PHASE2_EXTENSIONS = [
  "mp3",
  "mp4",
  "wav",
  "m4a",
  "mov",
  "avi",
  "mkv",
  "ogg",
  "webm",
  "aac",
  "flac",
];
export function getExtension(name: string): string {
  return (name.split(".").pop() ?? "").toLowerCase();
}

export type UploadPhase = "preparing" | "uploading" | "paused" | "saving" | "done";
export interface UploadSnapshot {
  phase: UploadPhase;
  bytesConfirmed: number;
  bytesSent: number;
  totalBytes: number;
  percent: number;
  message?: string;
}

const UploadPartSchema = z.object({
  upload_id: z.string().uuid(),
  part_number: z.number().int().positive(),
  size_bytes: z.number().int().nonnegative(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  already_present: z.boolean(),
});
const UploadPartStateSchema = z.object({
  part_number: z.number().int().positive(),
  size_bytes: z.number().int().nonnegative(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  etag: z.string().nullable().optional(),
});
type UploadPartState = z.infer<typeof UploadPartStateSchema>;
const UploadSessionSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  case_id: z.string().uuid(),
  state: z.enum(["initiated", "uploading", "completed", "expired", "cancelled"]),
  file_name: z.string().min(1),
  size_bytes: z.number().int().nonnegative(),
  total_parts: z.number().int().positive(),
  expires_at: z.string().datetime({ offset: true }),
  expiration: z.string().datetime({ offset: true }),
  storage_backend: z.enum(["local", "s3"]),
  part_size_bytes: z.number().int().positive(),
  protocolo: z.literal("dz23.multipart.v1"),
  protocol: z.literal("dz23.multipart.v1"),
  part_url_template: z.string().url(),
});
const UploadResumeSchema = UploadSessionSchema.extend({ parts: z.array(UploadPartStateSchema) });
const UploadCompleteSchema = z.object({
  upload_id: z.string().uuid(),
  document_id: z.string().uuid(),
  state: z.literal("completed"),
  server_sha256: z
    .string()
    .regex(/^[0-9a-f]{64}$/)
    .nullable(),
  size_bytes: z.number().int().nonnegative(),
});
const UploadPresignSchema = z.object({
  upload_id: z.string().uuid(),
  part_number: z.number().int().positive(),
  method: z.literal("PUT"),
  url: z.string().url(),
  headers: z.record(z.string(), z.string()),
  expires_at: z.string().datetime({ offset: true }),
});
export type UploadSession = z.infer<typeof UploadSessionSchema>;
export type UploadResume = z.infer<typeof UploadResumeSchema>;
export type UploadResult = { documentId: string; serverSha256: string | null };

export function createUploadController() {
  let paused = false;
  let cancelled = false;
  const abortController = new AbortController();
  return {
    pause() {
      if (!cancelled) paused = true;
    },
    resume() {
      if (!cancelled) paused = false;
    },
    cancel() {
      cancelled = true;
      paused = false;
      abortController.abort();
    },
    get isPaused() {
      return paused;
    },
    get isCancelled() {
      return cancelled;
    },
    get signal() {
      return abortController.signal;
    },
    async waitWhilePaused() {
      while (paused && !cancelled)
        await new Promise((resolve) => globalThis.setTimeout(resolve, 100));
    },
  };
}
export type UploadController = ReturnType<typeof createUploadController>;

function idempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function")
    return crypto.randomUUID();
  return `upload-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function transient(error: unknown): boolean {
  return (
    error instanceof ApiClientError && ["offline", "server", "rate_limited"].includes(error.kind)
  );
}
async function retryPart<T>(operation: () => Promise<T>, signal: AbortSignal): Promise<T> {
  let attempt = 0;
  while (true) {
    if (signal.aborted) throw new ApiClientError("aborted", "Upload cancelado.");
    try {
      return await operation();
    } catch (error) {
      if (!transient(error) || attempt >= 2) throw error;
      const delay = 250 * 2 ** attempt + Math.floor(Math.random() * 100);
      await new Promise<void>((resolve, reject) => {
        const timer = globalThis.setTimeout(resolve, delay);
        signal.addEventListener(
          "abort",
          () => {
            globalThis.clearTimeout(timer);
            reject(new ApiClientError("aborted", "Upload cancelado."));
          },
          { once: true },
        );
      });
      attempt += 1;
    }
  }
}
function assertNoUncontractedMetadata(data: DocumentUploadData): void {
  if (
    data.category_id ||
    data.client_id ||
    data.contract_id ||
    data.description ||
    (data.tags && data.tags.length > 0)
  ) {
    throw new ApiClientError(
      "validation",
      "O contrato de metadados documentais ainda não foi validado; nenhum arquivo foi enviado.",
    );
  }
}
export async function resumeUpload(uploadId: string, signal?: AbortSignal): Promise<UploadResume> {
  if (!z.string().uuid().safeParse(uploadId).success) {
    throw new ApiClientError("validation", "Identificador de sessão de upload inválido.");
  }
  return apiRequest(`/api/v1/uploads/${uploadId}`, {
    method: "GET",
    schema: UploadResumeSchema,
    signal,
  });
}
export async function cancelUpload(uploadId: string): Promise<UploadSession> {
  return apiRequest(`/api/v1/uploads/${uploadId}`, {
    method: "DELETE",
    schema: UploadSessionSchema,
  });
}

// O fluxo só aceita a sessão multipart assinada emitida pelo servidor; não usa storage legado.
export async function uploadDocumentWithProgress(
  data: DocumentUploadData,
  controller: UploadController,
  onSnapshot: (snapshot: UploadSnapshot) => void,
  options: {
    resumeUploadId?: string;
    onSession?: (session: UploadSession) => void;
  } = {},
): Promise<UploadResult> {
  assertNoUncontractedMetadata(data);
  if (!data.process_id)
    throw new ApiClientError("validation", "Selecione o processo antes de iniciar o upload.");
  const fallbackPartSize = 8 * 1024 * 1024;
  const totalParts = Math.max(1, Math.ceil(data.file.size / fallbackPartSize));
  let session: UploadSession | undefined;
  let alreadyUploaded = new Map<number, UploadPartState>();
  let confirmed = 0;
  onSnapshot({
    phase: "preparing",
    bytesConfirmed: 0,
    bytesSent: 0,
    totalBytes: data.file.size,
    percent: 0,
    message: "Criando sessão de upload…",
  });
  try {
    if (options.resumeUploadId) {
      const resumed = await resumeUpload(options.resumeUploadId, controller.signal);
      session = resumed;
      if (session.state !== "initiated" && session.state !== "uploading") {
        throw new ApiClientError("expired", "Esta sessão não pode mais ser retomada.");
      }
      const expectedName = data.name.trim() || data.file.name;
      if (session.file_name !== expectedName || session.size_bytes !== data.file.size) {
        throw new ApiClientError(
          "validation",
          "O nome ou tamanho do arquivo não corresponde à sessão. Selecione o arquivo original para retomar.",
        );
      }
      if (session.protocol !== "dz23.multipart.v1") {
        throw new ApiClientError("invalid_response", "Protocolo de upload inesperado.");
      }
      const expectedParts = Math.max(1, Math.ceil(data.file.size / session.part_size_bytes));
      if (session.total_parts !== expectedParts) {
        throw new ApiClientError(
          "invalid_response",
          "A sessão tem uma divisão de partes inválida.",
        );
      }
      alreadyUploaded = new Map(resumed.parts.map((part) => [part.part_number, part]));
      if (alreadyUploaded.size !== resumed.parts.length) {
        throw new ApiClientError("invalid_response", "A sessão retornou partes duplicadas.");
      }
      for (const part of resumed.parts) {
        if (part.part_number > session.total_parts) {
          throw new ApiClientError(
            "invalid_response",
            "A sessão retornou uma parte fora do intervalo.",
          );
        }
        const start = (part.part_number - 1) * session.part_size_bytes;
        const expectedPart = data.file.slice(
          start,
          Math.min(start + session.part_size_bytes, data.file.size),
        );
        const digest = await crypto.subtle.digest("SHA-256", await expectedPart.arrayBuffer());
        const expectedSha256 = Array.from(new Uint8Array(digest), (value) =>
          value.toString(16).padStart(2, "0"),
        ).join("");
        if (part.size_bytes !== expectedPart.size || part.sha256 !== expectedSha256) {
          throw new ApiClientError(
            "validation",
            "O conteúdo selecionado difere do que já foi enviado. A sessão foi mantida para selecionar o arquivo correto.",
          );
        }
        confirmed += part.size_bytes;
      }
    } else {
      session = await apiRequest(`/api/v1/casos/${data.process_id}/uploads`, {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey() },
        body: {
          file_name: data.name.trim() || data.file.name,
          size_bytes: data.file.size,
          total_parts: totalParts,
        },
        schema: UploadSessionSchema,
        signal: controller.signal,
      });
    }
    if (session.protocol !== "dz23.multipart.v1")
      throw new ApiClientError("invalid_response", "Protocolo de upload inesperado.");
    if (!options.resumeUploadId && session.total_parts !== totalParts) {
      await cancelUpload(session.id).catch(() => undefined);
      throw new ApiClientError(
        "invalid_response",
        "O limite de partes configurado no servidor difere deste cliente. A sessão foi cancelada sem enviar o arquivo.",
      );
    }
    if (session.case_id !== data.process_id) {
      if (!options.resumeUploadId) await cancelUpload(session.id).catch(() => undefined);
      throw new ApiClientError(
        "validation",
        "A sessão de upload pertence a outro processo. Selecione o processo vinculado à sessão para continuar.",
      );
    }
    if (!options.resumeUploadId) options.onSession?.(session);
    for (let partNumber = 1; partNumber <= session.total_parts; partNumber += 1) {
      const existing = alreadyUploaded.get(partNumber);
      if (existing) {
        onSnapshot({
          phase: "uploading",
          bytesConfirmed: confirmed,
          bytesSent: confirmed,
          totalBytes: data.file.size,
          percent: Math.round((confirmed / data.file.size) * 100),
          message: "Retomando a partir das partes confirmadas pelo servidor.",
        });
        continue;
      }
      await controller.waitWhilePaused();
      if (controller.isCancelled) throw new ApiClientError("aborted", "Upload cancelado.");
      const start = (partNumber - 1) * session.part_size_bytes;
      const body = data.file.slice(
        start,
        Math.min(start + session.part_size_bytes, data.file.size),
      );
      const part = await retryPart(async () => {
        if (session?.storage_backend === "local") {
          return apiBinaryRequest(`/api/v1/uploads/${session.id}/parts/${partNumber}`, {
            method: "PUT",
            body,
            schema: UploadPartSchema,
            signal: controller.signal,
          });
        }
        const presigned = await apiRequest(
          `/api/v1/uploads/${session?.id}/parts/${partNumber}/presign`,
          { method: "POST", schema: UploadPresignSchema, signal: controller.signal },
        );
        const response = await signedBinaryRequest(presigned.url, {
          method: presigned.method,
          body,
          headers: presigned.headers,
          signal: controller.signal,
        });
        const etag = response.headers.get("ETag");
        if (!etag)
          throw new ApiClientError("invalid_response", "O storage não retornou ETag para a parte.");
        const digest = await crypto.subtle.digest("SHA-256", await body.arrayBuffer());
        const sha256 = Array.from(new Uint8Array(digest), (value) =>
          value.toString(16).padStart(2, "0"),
        ).join("");
        return apiRequest(`/api/v1/uploads/${session?.id}/parts/${partNumber}/register`, {
          method: "POST",
          body: { size_bytes: body.size, sha256, etag },
          schema: UploadPartSchema,
          signal: controller.signal,
        });
      }, controller.signal);
      confirmed += part.size_bytes;
      onSnapshot({
        phase: "uploading",
        bytesConfirmed: confirmed,
        bytesSent: confirmed,
        totalBytes: data.file.size,
        percent: Math.round((confirmed / data.file.size) * 100),
      });
    }
    onSnapshot({
      phase: "saving",
      bytesConfirmed: confirmed,
      bytesSent: confirmed,
      totalBytes: data.file.size,
      percent: 100,
    });
    const complete = await apiRequest(`/api/v1/uploads/${session.id}/complete`, {
      method: "POST",
      schema: UploadCompleteSchema,
      signal: controller.signal,
    });
    onSnapshot({
      phase: "done",
      bytesConfirmed: complete.size_bytes,
      bytesSent: complete.size_bytes,
      totalBytes: data.file.size,
      percent: 100,
      message: "Upload concluído e confirmado pelo servidor.",
    });
    return {
      documentId: complete.document_id,
      serverSha256: complete.server_sha256,
    };
  } catch (error) {
    if (session && controller.isCancelled) await cancelUpload(session.id).catch(() => undefined);
    throw error;
  }
}
