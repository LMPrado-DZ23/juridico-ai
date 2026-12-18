import { ApiClientError } from "@/services/api-client";
import type { DocumentUploadData } from "../types";

/** Limites provisórios: a API deve validar cotas transacionalmente. */
export const PROVISIONAL_LIMITS = {
  maxFileBytes: 2 * 1024 * 1024 * 1024,
  maxProcessBytes: 20 * 1024 * 1024 * 1024,
  maxFilesPerProcess: 500,
  maxPagesPerProcess: 20000,
  validatedByRq17: false,
} as const;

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

/** Controlador de UI preservado para o contrato futuro; não abre conexões sozinho. */
export function createUploadController() {
  let paused = false;
  let cancelled = false;

  return {
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    cancel() {
      cancelled = true;
      paused = false;
    },
    get isPaused() {
      return paused;
    },
    get isCancelled() {
      return cancelled;
    },
    waitWhilePaused(): Promise<void> {
      return Promise.resolve();
    },
  };
}

export type UploadController = ReturnType<typeof createUploadController>;

export interface UploadResult {
  documentId: string;
  resumable: boolean;
}

/** Bloqueado até existir uma sessão multipart assinada emitida pela API. */
export async function uploadDocumentWithProgress(
  data: DocumentUploadData,
  _controller: UploadController,
  onSnapshot: (snapshot: UploadSnapshot) => void,
): Promise<UploadResult> {
  onSnapshot({
    phase: "preparing",
    bytesConfirmed: 0,
    bytesSent: 0,
    totalBytes: data.file.size,
    percent: 0,
    resumable: false,
    message: "O serviço de ingestão segura ainda não está disponível.",
  });
  throw new ApiClientError(
    "unavailable",
    "Upload indisponível: a API ainda não forneceu uma sessão multipart assinada.",
  );
}
