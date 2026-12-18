import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ApiClientError } from "@/services/api-client";
import { processSyncService } from "@/modules/legal-process/services/processSyncService";

const serviceSource = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/services/processSyncService.ts"),
  "utf8",
);

describe("processSyncService", () => {
  it("não mantém consultas Supabase legadas nem endpoint inventado", () => {
    expect(serviceSource).not.toContain("@/integrations/supabase/client");
    expect(serviceSource).not.toContain(".from(");
    expect(serviceSource).not.toContain("api/v1/");
    expect(serviceSource).toContain("fastapi-contract-missing");
  });

  it.each([
    ["getSources", () => processSyncService.getSources("tenant-from-legacy-call")],
    ["getRecentUpdates", () => processSyncService.getRecentUpdates("process-1")],
    ["startSync", () => processSyncService.startSync({ company_id: "tenant-from-legacy-call" })],
    ["markUpdateAsProcessed", () => processSyncService.markUpdateAsProcessed("update-1", "user-1")],
  ])("falha fechado em %s enquanto não houver contrato autorizado", async (_method, operation) => {
    await expect(operation()).rejects.toMatchObject({
      name: "ApiClientError",
      kind: "unavailable",
    });

    await expect(operation()).rejects.toSatisfy(
      (error) =>
        error instanceof ApiClientError &&
        error.message.includes("Nenhuma consulta legada foi executada"),
    );
  });
});
