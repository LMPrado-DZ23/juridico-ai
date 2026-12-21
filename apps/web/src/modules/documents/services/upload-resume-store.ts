import { z } from "zod";

const PendingUploadSchema = z.object({
  uploadId: z.string().uuid(),
  processId: z.string().uuid(),
});
const PendingUploadsSchema = z.array(PendingUploadSchema).max(100);

export type PendingUploadRef = z.infer<typeof PendingUploadSchema>;

export function uploadResumeStorageKey(userId: string, tenantId: string): string {
  return `dz23.upload-resume.v1.${tenantId}.${userId}`;
}

export function readPendingUploads(key: string): PendingUploadRef[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = PendingUploadsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function writePendingUploads(key: string, uploads: PendingUploadRef[]): boolean {
  if (typeof window === "undefined") return false;
  const parsed = PendingUploadsSchema.safeParse(uploads);
  if (!parsed.success) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(parsed.data));
    return true;
  } catch {
    return false;
  }
}

export function rememberPendingUpload(key: string, upload: PendingUploadRef): boolean {
  const current = readPendingUploads(key).filter((item) => item.uploadId !== upload.uploadId);
  return writePendingUploads(key, [...current, upload]);
}

export function forgetPendingUpload(key: string, uploadId: string): boolean {
  const remaining = readPendingUploads(key).filter((item) => item.uploadId !== uploadId);
  if (remaining.length > 0) return writePendingUploads(key, remaining);
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
