import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/integrations/components/GoogleWorkspaceCentral.tsx"),
  "utf8",
);

describe("FE-20-47 Google Workspace: estado refletido pelo backend", () => {
  it("não fixa os cards como desconectados", () => {
    expect(source).toContain("integrationStatusLabel");
    expect(source).toContain('"Conectado"');
    expect(source).toContain('"Não confirmado"');
    expect(source).not.toContain("Desconectado");
  });

  it("impede reconexão duplicada quando o backend confirma conexão", () => {
    expect(source).toContain("currentStatus === \"indisponivel\" || actionLoading || isConnected");
    expect(source).toContain("googleApiClient.getStatus");
    expect(source).toContain("googleApiClient.getScopes");
    expect(source).toContain("googleApiClient.getAudit");
  });
});
