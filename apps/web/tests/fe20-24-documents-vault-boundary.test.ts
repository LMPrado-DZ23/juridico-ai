import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "src");

describe("FE-20-24: Central Documental sem vault Supabase órfão", () => {
  it("não mantém o serviço vault legado sem consumidores", () => {
    expect(existsSync(resolve(root, "modules/documents/services/vault-service.ts"))).toBe(false);
  });

  it("preserva o contrato fail-closed e o transporte multipart preparado", () => {
    const service = readFileSync(
      resolve(root, "modules/documents/services/document-service.ts"),
      "utf8",
    );
    const upload = readFileSync(
      resolve(root, "modules/documents/services/multipart-upload.ts"),
      "utf8",
    );

    expect(service).toContain("DocumentsUnavailableError");
    expect(service).not.toMatch(/supabase|company_id|createSignedUrl|getPublicUrl/);
    expect(upload).toContain("dz23.multipart.v1");
    expect(upload).toContain("uploadDocumentWithProgress");
  });
});
