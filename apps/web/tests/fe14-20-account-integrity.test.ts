import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-20A: conta, empresa e convites fail-closed", () => {
  it("não consulta nem altera empresa pelo cliente", () => {
    const company = read("src/routes/minha-empresa.tsx");

    expect(company).toContain('permission="settings.view"');
    expect(company).toContain("Dados da empresa indisponíveis");
    expect(company).toContain('role="status"');
    expect(company).not.toContain("supabase");
    expect(company).not.toContain("company_id");
    expect(company).not.toContain("select('*')");
    expect(company).not.toContain("toast.success");
  });

  it("não altera perfil nem publica avatar sem contrato de identidade", () => {
    const profile = read("src/routes/perfil.tsx");

    expect(profile).toContain("isAuthenticated");
    expect(profile).toContain("hasProfileError");
    expect(profile).toContain("ConnectedProfileEditor");
    expect(profile).toMatch(
      /if\s*\(\s*!isAuthenticated\s*\|\|\s*hasProfileError\s*\|\|\s*!user\?\.id\s*\|\|\s*!profile\?\.company_id\s*\|\|\s*profile\.id\s*!==\s*user\.id\s*\)\s*\{\s*return\s*<p role="alert">Entre com uma sessão válida para consultar seu perfil\.<\/p>/,
    );
    expect(profile).toContain("Entre com uma sessão válida para consultar seu perfil.");
    expect(profile).toContain('role="status"');
    expect(profile).not.toContain("supabase");
    expect(profile).not.toContain("getPublicUrl");
    expect(profile).not.toContain("avatar_url");
    expect(profile).not.toContain("toast.success");
  });

  it("não valida nem aceita convite diretamente no navegador", () => {
    const register = read("src/pages/auth/RegisterPage.tsx");

    expect(register).toContain("Convite indisponível");
    expect(register).toContain(
      "Este convite ainda não pode ser validado e consumido pelo serviço autorizado.",
    );
    expect(register).not.toContain('from("user_invites"');
    expect(register).not.toContain('.eq("token", token)');
    expect(register).not.toContain("aguarda confirmação do serviço autorizado");
  });
});
