import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BACKEND_OPERATIONS } from "@/contracts";

function source(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("contrato frontend de storage F2-03", () => {
  it("mantém presign e registro no servidor, sem escolher tenant ou bucket", () => {
    const operations = BACKEND_OPERATIONS.filter((operation) => operation.id.startsWith("upload."));
    expect(operations.map((operation) => operation.id)).toEqual([
      "upload.sessao",
      "upload.presign-part",
      "upload.register-part",
      "upload.reconcile-expired",
    ]);
    expect(operations.every((operation) => operation.sensitive)).toBe(true);
    expect(source("src/modules/documents/services/multipart-upload.ts")).toContain(
      "sessão multipart assinada",
    );
    expect(source("src/modules/documents/services/multipart-upload.ts")).not.toContain(
      "supabase.storage",
    );
  });
});
