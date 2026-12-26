import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const PORTAL_ROUTES = resolve(process.cwd(), "src/routes/portal-cliente");
const PORTAL_HOOK = resolve(process.cwd(), "src/modules/crm/hooks/use-portal.ts");

function portalSources() {
  const routeSources = readdirSync(PORTAL_ROUTES)
    .filter((fileName) => fileName.endsWith(".tsx"))
    .map((fileName) => ({
      fileName: `src/routes/portal-cliente/${fileName}`,
      contents: readFileSync(resolve(PORTAL_ROUTES, fileName), "utf8"),
    }));

  return [
    ...routeSources,
    {
      fileName: "src/modules/crm/hooks/use-portal.ts",
      contents: readFileSync(PORTAL_HOOK, "utf8"),
    },
  ];
}

function portalSourceText() {
  return portalSources()
    .map(({ fileName, contents }) => `\n// ${fileName}\n${contents}`)
    .join("\n");
}

describe("FE-17-03-C — integridade estrutural do Portal do Cliente", () => {
  it("não consulta o portal fora de um contrato de API autorizado", () => {
    const source = portalSourceText();

    expect(source).not.toMatch(/from\s+["']@\/integrations\/supabase\/client["']/);
    expect(source).not.toMatch(/\bsupabase\s*\.from\s*\(/);
    expect(source).not.toMatch(/\bsupabase\s*\.rpc\s*\(/);
  });

  it("não declara sucesso nem confirma mutação sem resposta contratual verificável", () => {
    const source = portalSourceText();

    expect(source).not.toMatch(/toast\.success\s*\(/);
    expect(source).not.toMatch(/sucesso|enviada com sucesso|operação concluída/i);
  });

  it("não usa client_id fornecido pelo frontend como autoridade de identidade", () => {
    const source = portalSourceText();

    expect(source).not.toMatch(/\.eq\(\s*["']client_id["']/);
    expect(source).not.toMatch(/\bclient_id\s*:/);
    expect(source).not.toMatch(/portal\?\.client\?\.id/);
  });
});
