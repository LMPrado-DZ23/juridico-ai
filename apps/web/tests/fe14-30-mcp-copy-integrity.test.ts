import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(
  resolve(process.cwd(), "src/modules/mcp/pages/McpCentralPage.tsx"),
  "utf8",
);

describe("FE-14-30 MCP Central copy integrity", () => {
  it("describes only capabilities supported by the authenticated registry", () => {
    expect(page).toContain("Registry MCP autenticado disponível");
    expect(page).toContain("O overview informa o estado retornado pela API MCP");
    expect(page).toContain("A API valida a credencial configurada");
    expect(page).toContain(
      "A IA só pode executar as ferramentas retornadas pelo registry MCP autenticado",
    );
    expect(page).toContain("Esta interface não concede aprovação");
    expect(page).toContain("nem altera a autorização do");
    expect(page).toContain("servidor.");
  });

  it("rejects unverified operational or approval claims", () => {
    expect(page).not.toContain("MCP operacional e tenant-scoped");
    expect(page).not.toContain("O OAuth valida emissor");
    expect(page).not.toContain("A IA pode iniciar, cancelar");
    expect(page).not.toContain("a decisão final continua sendo sempre humana");
    expect(page).not.toContain("URL e conexão só aparecem quando configuradas e testadas.");
    expect(page).not.toContain("Configurado:");
    expect(page).not.toContain("Testado:");
    expect(page).not.toContain("Último teste:");
  });
});
