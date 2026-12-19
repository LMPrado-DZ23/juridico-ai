import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-26: Central MCP alinhada ao registry real", () => {
  it("não apresenta ferramentas planejadas como se fossem registradas", () => {
    const page = read("src/modules/mcp/pages/McpCentralPage.tsx");

    expect(page).toContain('const ENDPOINT = "/api/v1/mcp/overview"');
    expect(page).toContain("Ferramenta devolvida pelo registry MCP autenticado.");
    expect(page).not.toContain("buscar_processos");
    expect(page).not.toContain("criar_rascunho");
    expect(page).not.toContain("solicitar_aprovacao");
    expect(page).not.toContain("minutas.solicitar_aprovacao");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("python -m dz23_mcp");
    expect(page).not.toContain("stdio local");
  });

  it("mantém o cliente operacional limitado às duas ferramentas verificadas", () => {
    const service = read("src/modules/mcp/services/mcp-service.ts");
    const contract = read("src/modules/mcp/contracts/mcp.ts");

    expect(service).toContain("/api/v1/mcp/executar");
    expect(contract).toContain('z.enum(["consultar_processo", "atualizar_processo"])');
    expect(contract).not.toContain("criar_rascunho");
    expect(contract).not.toContain("solicitar_aprovacao");
    expect(contract).not.toContain("tenantId");
  });
});
