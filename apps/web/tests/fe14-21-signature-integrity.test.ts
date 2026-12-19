import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-21: Sign Engine fail-closed", () => {
  it("protege a fila e não exibe estado operacional sem contrato", () => {
    const page = read("src/modules/signatures/pages/SignaturesListPage.tsx");

    expect(page).toContain('permission="contract.approve"');
    expect(page).toContain("Sign Engine indisponível");
    expect(page).toContain('role="status"');
    expect(page).not.toContain("useSignatures");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("signing_url");
    expect(page).not.toContain("Assinado");
  });

  it("fecha o componente embutido e impede dados ou ações fictícias", () => {
    const manager = read("src/modules/contracts/components/SignatureManager.tsx");

    expect(manager).toContain("Solicitação de assinatura indisponível");
    expect(manager).toContain('role="status"');
    expect(manager).not.toContain("useSendForSignature");
    expect(manager).not.toContain("window.open");
    expect(manager).not.toContain("signer_email");
    expect(manager).not.toContain("external_id");
  });

  it("não mantém fronteira Supabase, company_id ou api_key nos serviços", () => {
    const files = [
      "src/hooks/use-signatures.ts",
      "src/modules/signatures/services/signature-service.ts",
      "src/services/signatures/signature-service.ts",
      "src/services/signatures/providers.ts",
    ]
      .map(read)
      .join("\n");

    expect(files).toContain("IntegrationDisabledError");
    expect(files).not.toContain("supabase");
    expect(files).not.toContain("company_id");
    expect(files).not.toContain("api_key");
    expect(files).not.toContain("functions.invoke");
  });
});
