import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { ApiClientError, apiRequest } from "@/services/api-client";
import { MultipartUploadCreateSchema, type DocumentUploadData } from "../types";

/** Limites de produto; o servidor permanece a autoridade final sobre cotas. */
export const PROVISIONAL_LIMITS = {
  maxFileBytes: 2 * 1024 * 1024 * 1024,
  maxProcessBytes: 20 * 1024 * 1024 * 1024,
  maxFilesPerProcess: 500,
  maxPagesPerProcess: 20000,
  validatedByRq17: false,
} as const;

/** Deve acompanhar o default público de `DZ23_UPLOAD_MAX_PART_BYTES` no FastAPI. */
export const UPLOAD_PART_BYTES = 8 * 1024 * 1024;
const MAX_PART_RETRIES = 3;

export const PILOT_EXTENSIONS = ["pdf", "tif", "tiff", "jpg", "jpeg", "png", "zip"];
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
  resumable: boolean;
  message?: string;
}

export function createUploadController() {
  const abortController = new AbortController();
  let paused = false;
  const waiters = new Set<{
    resolve: () => void;
    reject: (reason: unknown) => void;
  }>();

  const releaseWaiters = (reason?: unknown) => {
    for (const waiter of waiters) {
      if (reason) waiter.reject(reason);
      else waiter.resolve();
    }
    waiters.clear();
  };

  return {
    pause() {
      if (!abortController.signal.aborted) paused = true;
    },
    resume() {
      paused = false;
      releaseWaiters();
    },
    cancel() {
      paused = false;
      abortController.abort();
      releaseWaiters(new DOMException("Upload cancelado.", "AbortError"));
    },
    get isPaused() {
      return paused;
    },
    get isCancelled() {
      return abortController.signal.aborted;
    },
    get signal() {
      return abortController.signal;
    },
    waitWhilePaused(): Promise<void> {
      if (abortController.signal.aborted) {
        return Promise.reject(new DOMException("Upload cancelado.", "AbortError"));
      }
      if (!paused) return Promise.resolve();
      return new Promise<void>((resolve, reject) => {
        waiters.add({ resolve, reject });
      });
    },
  };
}

export type UploadController = ReturnType<typeof createUploadController>;

export interface UploadResult {
  uploadId: string;
  documentId: string;
  resumable: true;
  serverSha256: string | null;
  sizeBytes: number;
}

export interface UploadOptions {
  idempotencyKey?: string;
  signal?: AbortSignal;
  partSizeBytes?: number;
}

const UploadSessionSchema = z.object({
  id: z.string().uuid(),
  document_id: z.string().uuid(),
  state: z.string().min(1),
  file_name: z.string().min(1),
  size_bytes: z.number().int().nonnegative(),
  total_parts: z.number().int().positive(),
  expires_at: z.string().min(1),
  part_url_template: z.string().min(1),
});

const UploadPartSchema = z.object({
  upload_id: z.string().uuid(),
  part_number: z.number().int().positive(),
  size_bytes: z.number().int().nonnegative(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  already_present: z.boolean(),
});

const UploadCompleteSchema = z.object({
  upload_id: z.string().uuid(),
  document_id: z.string().uuid(),
  state: z.string().min(1),
  server_sha256: z
    .string()
    .regex(/^[0-9a-f]{64}$/)
    .nullable(),
  size_bytes: z.number().int().nonnegative(),
});

type UploadSession = z.infer<typeof UploadSessionSchema>;
type UploadPart = z.infer<typeof UploadPartSchema>;
type UploadComplete = z.infer<typeof UploadCompleteSchema>;

function apiOrigin(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) return "";
  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    throw new ApiClientError("validation", "A base da API não é válida.");
  }
  const localDevelopment =
    import.meta.env.DEV && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  if (parsed.username || parsed.password || (parsed.protocol !== "https:" && !localDevelopment)) {
    throw new ApiClientError(
      "validation",
      "A base da API precisa usar uma origem HTTPS permitida.",
    );
  }
  return parsed.toString().replace(/\/+$/, "");
}

function apiPath(path: string): string {
  if (
    !path.startsWith("/") ||
    path.includes("\\") ||
    [...path].some((character) => {
      const code = character.charCodeAt(0);
      return code < 0x20 || code === 0x7f;
    })
  ) {
    throw new ApiClientError("validation", "O caminho da API é inválido.");
  }
  return `${apiOrigin()}${path}`;
}

function makeIdempotencyKey(): string {
  return `web-upload-${crypto.randomUUID()}`;
}

function abortError(): ApiClientError {
  return new ApiClientError("offline", "Upload cancelado ou interrompido.");
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function isRetryable(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    (error.kind === "offline" || error.kind === "server" || error.kind === "rate_limited")
  );
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise((resolve, reject) => {
    const timeout = globalThis.setTimeout(resolve, ms);
    const onAbort = () => {
      globalThis.clearTimeout(timeout);
      reject(abortError());
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function authenticatedHeaders(): Promise<Headers> {
  const headers = new Headers({ Accept: "application/json" });
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new ApiClientError("unauthorized", "Sua sessão não pôde ser validada.", 401);
  if (data.session?.access_token) {
    headers.set("Authorization", `Bearer ${data.session.access_token}`);
  }
  return headers;
}

async function readErrorBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) return response.json().catch(() => undefined);
  return response.text().catch(() => undefined);
}

function errorFromPartResponse(response: Response, body: unknown): ApiClientError {
  const detail =
    typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string"
      ? body.detail
      : `A API respondeu com status ${response.status}.`;
  if (response.status === 401)
    return new ApiClientError("unauthorized", detail, 401, undefined, body);
  if (response.status === 403) return new ApiClientError("forbidden", detail, 403, undefined, body);
  if (response.status === 404) return new ApiClientError("not_found", detail, 404, undefined, body);
  if (response.status === 409) return new ApiClientError("conflict", detail, 409, undefined, body);
  if (response.status === 410)
    return new ApiClientError("unavailable", detail, 410, undefined, body);
  if (response.status === 413 || response.status === 422) {
    return new ApiClientError("validation", detail, response.status, undefined, body);
  }
  if (response.status === 429) {
    return new ApiClientError(
      "rate_limited",
      detail,
      429,
      response.headers.get("Retry-After") ?? undefined,
      body,
    );
  }
  if (response.status >= 500)
    return new ApiClientError("server", detail, response.status, undefined, body);
  return new ApiClientError("unavailable", detail, response.status, undefined, body);
}

async function putPart(
  uploadId: string,
  partNumber: number,
  bytes: Blob,
  signal: AbortSignal,
): Promise<UploadPart> {
  let attempt = 0;
  while (true) {
    if (signal.aborted) throw abortError();
    try {
      const headers = await authenticatedHeaders();
      headers.set("Content-Type", "application/octet-stream");
      const response = await fetch(apiPath(`/api/v1/uploads/${uploadId}/parts/${partNumber}`), {
        method: "PUT",
        body: bytes,
        credentials: "include",
        headers,
        signal,
      });
      const body = await readErrorBody(response);
      if (!response.ok) throw errorFromPartResponse(response, body);
      const parsed = UploadPartSchema.safeParse(body);
      if (!parsed.success) {
        throw new ApiClientError(
          "invalid_response",
          "A resposta da parte não corresponde ao contrato.",
        );
      }
      return parsed.data;
    } catch (error) {
      if (isAbort(error) || signal.aborted) throw abortError();
      const normalizedError =
        error instanceof TypeError
          ? new ApiClientError(
              "offline",
              "Não foi possível enviar esta parte.",
              undefined,
              undefined,
              error,
            )
          : error;
      if (!isRetryable(normalizedError) || attempt >= MAX_PART_RETRIES - 1) throw normalizedError;
      attempt += 1;
      await sleep(250 * 2 ** (attempt - 1), signal);
    }
  }
}

async function waitForResume(controller: UploadController): Promise<void> {
  try {
    await controller.waitWhilePaused();
  } catch (error) {
    if (isAbort(error)) throw abortError();
    throw error;
  }
}

export async function uploadDocumentWithProgress(
  data: DocumentUploadData,
  controller: UploadController,
  onSnapshot: (snapshot: UploadSnapshot) => void,
  options: UploadOptions = {},
): Promise<UploadResult> {
  if (!data.process_id) {
    throw new ApiClientError("validation", "Selecione o processo que receberá o documento.");
  }
  const partSize = options.partSizeBytes ?? UPLOAD_PART_BYTES;
  if (!Number.isSafeInteger(partSize) || partSize < 1024) {
    throw new ApiClientError("validation", "O tamanho da parte do upload é inválido.");
  }
  const totalParts = Math.max(1, Math.ceil(data.file.size / partSize));
  const idempotencyKey = options.idempotencyKey ?? makeIdempotencyKey();
  const signalController = new AbortController();
  const abortForwarder = () => signalController.abort();
  controller.signal.addEventListener("abort", abortForwarder, { once: true });
  options.signal?.addEventListener("abort", abortForwarder, { once: true });

  const emit = (phase: UploadPhase, confirmed: number, message?: string) => {
    onSnapshot({
      phase,
      bytesConfirmed: confirmed,
      bytesSent: confirmed,
      totalBytes: data.file.size,
      percent: data.file.size === 0 ? 0 : Math.round((confirmed / data.file.size) * 100),
      resumable: true,
      ...(message ? { message } : {}),
    });
  };

  try {
    emit("preparing", 0, "Criando sessão segura de upload.");
    const createPayload = MultipartUploadCreateSchema.parse({
      file_name: data.file.name,
      size_bytes: data.file.size,
      total_parts: totalParts,
    });
    const session = await apiRequest<UploadSession>(`/api/v1/casos/${data.process_id}/uploads`, {
      method: "POST",
      body: createPayload,
      headers: { "Idempotency-Key": idempotencyKey },
      schema: UploadSessionSchema,
      signal: signalController.signal,
    });

    let confirmed = 0;
    for (let partNumber = 1; partNumber <= session.total_parts; partNumber += 1) {
      await waitForResume(controller);
      if (signalController.signal.aborted) throw abortError();
      const start = (partNumber - 1) * partSize;
      const bytes = data.file.slice(start, Math.min(start + partSize, data.file.size));
      emit(controller.isPaused ? "paused" : "uploading", confirmed);
      const part = await putPart(session.id, partNumber, bytes, signalController.signal);
      confirmed += part.size_bytes;
      emit(
        "uploading",
        confirmed,
        part.already_present ? "Parte já confirmada; retomando." : undefined,
      );
    }

    emit("saving", confirmed, "Finalizando e calculando o hash no servidor.");
    const completed = await apiRequest<UploadComplete>(`/api/v1/uploads/${session.id}/complete`, {
      method: "POST",
      schema: UploadCompleteSchema,
      signal: signalController.signal,
    });
    emit("done", completed.size_bytes, "Upload concluído pelo servidor.");
    return {
      uploadId: completed.upload_id,
      documentId: completed.document_id,
      resumable: true,
      serverSha256: completed.server_sha256,
      sizeBytes: completed.size_bytes,
    };
  } catch (error) {
    if (isAbort(error) || signalController.signal.aborted) throw abortError();
    throw error;
  } finally {
    controller.signal.removeEventListener("abort", abortForwarder);
    options.signal?.removeEventListener("abort", abortForwarder);
  }
}
