import { afterEach, describe, expect, it } from "vitest";
import {
  forgetPendingUpload,
  readPendingUploads,
  rememberPendingUpload,
  uploadResumeStorageKey,
  writePendingUploads,
} from "@/modules/documents/services/upload-resume-store";

const uploadA = {
  uploadId: "00000000-0000-4000-8000-000000000001",
  processId: "00000000-0000-4000-8000-000000000011",
};
const uploadB = {
  uploadId: "00000000-0000-4000-8000-000000000002",
  processId: "00000000-0000-4000-8000-000000000012",
};

afterEach(() => window.localStorage.clear());

describe("armazenamento local mínimo para retomar multipart", () => {
  it("separa referências pela identidade autenticada e tenant", () => {
    const userA = uploadResumeStorageKey("usuario-a", "empresa-a");
    const userB = uploadResumeStorageKey("usuario-b", "empresa-a");
    const tenantB = uploadResumeStorageKey("usuario-a", "empresa-b");
    expect(new Set([userA, userB, tenantB]).size).toBe(3);
  });

  it("armazena somente IDs e remove uma sessão ao concluir ou cancelar", () => {
    const key = uploadResumeStorageKey("usuario-a", "empresa-a");
    expect(rememberPendingUpload(key, uploadA)).toBe(true);
    expect(rememberPendingUpload(key, uploadB)).toBe(true);
    expect(readPendingUploads(key)).toEqual([uploadA, uploadB]);
    expect(forgetPendingUpload(key, uploadA.uploadId)).toBe(true);
    expect(readPendingUploads(key)).toEqual([uploadB]);
    expect(window.localStorage.getItem(key)).not.toContain("file_name");
    expect(window.localStorage.getItem(key)).not.toContain("sha256");
  });

  it("descarta JSON ou IDs inválidos sem confiar no conteúdo local", () => {
    const key = uploadResumeStorageKey("usuario-a", "empresa-a");
    window.localStorage.setItem(key, "{malformed");
    expect(readPendingUploads(key)).toEqual([]);
    expect(writePendingUploads(key, [{ uploadId: "bad", processId: "bad" }])).toBe(false);
  });
});
