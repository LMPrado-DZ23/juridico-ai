import { supabase } from "@/integrations/supabase/client";
import type { DocumentUploadData } from "../types";

const CHUNK_SIZE = 6 * 1024 * 1024;
const TUS_VERSION = "1.0.0";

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

/** Limites provisórios E9. Nenhum deles foi validado pelo RQ-17. */
export const PROVISIONAL_LIMITS = {
  maxFileBytes: 2 * 1024 * 1024 * 1024,
  maxProcessBytes: 20 * 1024 * 1024 * 1024,
  maxFilesPerProcess: 500,
  maxPagesPerProcess: 20000,
  validatedByRq17: false,
} as const;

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
  let paused = false;
  let cancelled = false;
  let xhr: XMLHttpRequest | null = null;
  let wake: (() => void) | null = null;

  return {
    pause() {
      paused = true;
      xhr?.abort();
    },
    resume() {
      paused = false;
      wake?.();
      wake = null;
    },
    cancel() {
      cancelled = true;
      paused = false;
      xhr?.abort();
      wake?.();
      wake = null;
    },
    get isPaused() {
      return paused;
    },
    get isCancelled() {
      return cancelled;
    },
    waitWhilePaused(): Promise<void> {
      if (!paused) return Promise.resolve();
      return new Promise<void>((resolve) => {
        wake = () => {
          wake = null;
          resolve();
        };
      });
    },
    setXhr(next: XMLHttpRequest | null) {
      xhr = next;
    },
  };
}

export type UploadController = ReturnType<typeof createUploadController>;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function resolveStorageBase(): string | null {
  const client = supabase as unknown as { storageUrl?: string; supabaseUrl?: string };
  const raw = client.storageUrl ?? client.supabaseUrl;
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

async function createSession(
  base: string,
  token: string,
  objectPath: string,
  file: File,
): Promise<string> {
  const metadata = [
    `bucketName ${toBase64("documents")}`,
    `objectName ${toBase64(objectPath)}`,
    `contentType ${toBase64(file.type || "application/octet-stream")}`,
  ].join(",");

  const response = await fetch(`${base}/storage/v1/upload/resumable`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Tus-Resumable": TUS_VERSION,
      "Upload-Length": String(file.size),
      "Upload-Metadata": metadata,
      "x-upsert": "false",
    },
  });

  if (!response.ok) {
    throw new Error(`Sessão de envio por partes recusada (${response.status}).`);
  }

  const location = response.headers.get("Location");
  if (!location) throw new Error("Sessão de envio sem endereço de retomada.");
  return new URL(location, base).toString();
}

async function readOffset(url: string, token: string): Promise<number> {
  const response = await fetch(url, {
    method: "HEAD",
    headers: {
      Authorization: `Bearer ${token}`,
      "Tus-Resumable": TUS_VERSION,
    },
  });
  if (!response.ok) throw new Error("Não foi possível consultar o progresso do envio.");
  return Number(response.headers.get("Upload-Offset") ?? "0");
}

function sendChunk(
  url: string,
  token: string,
  file: File,
  offset: number,
  controller: UploadController,
  onBytes: (sent: number) => void,
): Promise<number> {
  const end = Math.min(offset + CHUNK_SIZE, file.size);
  const blob = file.slice(offset, end);

  return new Promise<number>((resolve, reject) => {
    const request = new XMLHttpRequest();
    controller.setXhr(request);
    request.open("PATCH", url, true);
    request.setRequestHeader("Authorization", `Bearer ${token}`);
    request.setRequestHeader("Tus-Resumable", TUS_VERSION);
    request.setRequestHeader("Upload-Offset", String(offset));
    request.setRequestHeader("Content-Type", "application/offset+octet-stream");
    request.setRequestHeader("Content-Range", `bytes ${offset}-${end - 1}/${file.size}`);

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onBytes(offset + event.loaded);
    };
    request.onload = () => {
      controller.setXhr(null);
      if (request.status >= 200 && request.status < 300) {
        const header = request.getResponseHeader("Upload-Offset");
        resolve(header ? Number(header) : end);
      } else {
        reject(new Error(`Falha ao enviar parte (${request.status}).`));
      }
    };
    request.onerror = () => {
      controller.setXhr(null);
      reject(new Error("Falha de rede ao enviar parte."));
    };
    request.onabort = () => {
      controller.setXhr(null);
      reject(new Error("Envio interrompido."));
    };
    request.send(blob);
  });
}

export interface UploadResult {
  documentId: string;
  resumable: boolean;
}

export async function uploadDocumentWithProgress(
  data: DocumentUploadData,
  controller: UploadController,
  onSnapshot: (snapshot: UploadSnapshot) => void,
): Promise<UploadResult> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const session = sessionData.session;
  if (!session) throw new Error("Sessão expirada. Entre novamente para enviar arquivos.");

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("company_id")
    .eq("id", session.user.id)
    .single();
  if (profileError || !profile) throw new Error("Perfil da empresa não encontrado.");

  const companyId = profile.company_id as string;
  const extension = getExtension(data.file.name);
  const filePath = `${companyId}/${crypto.randomUUID()}.${extension}`;
  const total = data.file.size;
  const token = session.access_token;

  const emit = (partial: Partial<UploadSnapshot>) =>
    onSnapshot({
      phase: "uploading",
      bytesConfirmed: 0,
      bytesSent: 0,
      totalBytes: total,
      percent: 0,
      resumable: false,
      ...partial,
    });

  emit({ phase: "preparing" });

  let uploaded = false;
  let resumable = false;
  const base = resolveStorageBase();

  if (base) {
    let offset = 0;
    try {
      const location = await createSession(base, token, filePath, data.file);
      resumable = true;
      let attempts = 0;
      let wasPaused = false;

      while (offset < total) {
        if (controller.isCancelled) throw new Error("Upload cancelado pelo usuário.");
        if (controller.isPaused) {
          await controller.waitWhilePaused();
          wasPaused = true;
        }
        if (controller.isCancelled) throw new Error("Upload cancelado pelo usuário.");

        if (wasPaused) {
          try {
            offset = await readOffset(location, token);
          } catch {
            /* mantém o deslocamento local */
          }
          wasPaused = false;
        }

        try {
          offset = await sendChunk(location, token, data.file, offset, controller, (sent) =>
            emit({
              phase: "uploading",
              resumable: true,
              bytesConfirmed: offset,
              bytesSent: sent,
              percent: total > 0 ? Math.round((sent / total) * 100) : 0,
            }),
          );
          attempts = 0;
        } catch (error) {
          if (controller.isCancelled) throw new Error("Upload cancelado pelo usuário.");
          if (controller.isPaused) {
            emit({
              phase: "paused",
              resumable: true,
              bytesConfirmed: offset,
              bytesSent: offset,
              percent: total > 0 ? Math.round((offset / total) * 100) : 0,
              message: "Envio pausado. As partes confirmadas não serão reenviadas.",
            });
            wasPaused = true;
            continue;
          }

          attempts += 1;
          if (attempts > 5) {
            throw new Error(
              "Queda de rede persistente. Nenhuma parte confirmada foi reenviada; tente novamente.",
            );
          }
          emit({
            phase: "uploading",
            resumable: true,
            bytesConfirmed: offset,
            bytesSent: offset,
            percent: total > 0 ? Math.round((offset / total) * 100) : 0,
            message: "Queda de rede. Retomando a partir da última parte confirmada.",
          });
          await delay(2000 * attempts);
          try {
            offset = await readOffset(location, token);
          } catch {
            /* mantém o deslocamento local */
          }
        }
      }

      uploaded = true;
    } catch (error) {
      if (controller.isCancelled) throw error;
      if (offset > 0) throw error;
      resumable = false;
    }
  }

  if (!uploaded) {
    emit({
      phase: "uploading",
      resumable: false,
      message: "Envio sem retomada por partes neste ambiente.",
    });
    const { error } = await supabase.storage.from("documents").upload(filePath, data.file);
    if (error) throw error;
  }

  emit({
    phase: "saving",
    resumable,
    bytesConfirmed: total,
    bytesSent: total,
    percent: 100,
    message: "Registrando o documento.",
  });

  const { data: document, error: documentError } = await supabase
    .from("documents")
    .insert({
      company_id: companyId,
      name: data.name,
      file_path: filePath,
      file_type: data.file.type,
      file_size: data.file.size,
      category_id: data.category_id,
      client_id: data.client_id,
      process_id: data.process_id,
      contract_id: data.contract_id,
      description: data.description,
      tags: data.tags,
      version: 1,
    })
    .select()
    .single();
  if (documentError) throw documentError;

  const { error: versionError } = await supabase.from("document_versions").insert({
    company_id: companyId,
    document_id: document.id,
    version: 1,
    file_path: filePath,
    file_size: data.file.size,
    created_by: session.user.id,
  });
  if (versionError) throw versionError;

  emit({ phase: "done", resumable, bytesConfirmed: total, bytesSent: total, percent: 100 });
  return { documentId: document.id as string, resumable };
}
