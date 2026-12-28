import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-19: Master e Diagnóstico fail-closed", () => {
  it("protege Core Engine e não afirma operação sem contrato", () => {
    const master = read("src/routes/configuracoes/master.tsx");

    expect(master).toContain('permission="master.view"');
    expect(master).toContain("Core Engine indisponível");
    expect(master).toContain("Administração / plataforma");
    expect(master).toContain("font-serif text-3xl font-semibold");
    expect(master).toContain('role="status"');
    expect(master).not.toContain("ATIVO");
    expect(master).not.toContain("RSA/AES ativas");
    expect(master).not.toContain('defaultValue="overview"');
    expect(master).not.toContain("TabsTrigger");
    expect(master).not.toContain("supabase");
  });

  it("protege Diagnóstico e não consulta logs ou executa polling no cliente", () => {
    const diagnostic = read("src/routes/configuracoes/diagnostico.tsx");

    expect(diagnostic).toContain('permission="settings.diagnostic"');
    expect(diagnostic).toContain("Diagnóstico indisponível");
    expect(diagnostic).toContain("Administração / observabilidade");
    expect(diagnostic).toContain("font-serif text-3xl font-semibold");
    expect(diagnostic).toContain('role="status"');
    expect(diagnostic).toContain("Nenhum log, URL, identificador, metadata ou polling");
    expect(diagnostic).not.toContain("supabase");
    expect(diagnostic).not.toContain("auth_event_logs");
    expect(diagnostic).not.toContain("select('*')");
    expect(diagnostic).not.toContain("refetchInterval");
    expect(diagnostic).not.toContain("JSON.stringify");
  });

  it("mantém o perfil protegido com a mesma hierarquia editorial", () => {
    const profile = read("src/routes/perfil.tsx");

    expect(profile).toContain("if (loading)");
    expect(profile).toContain("if (!isAuthenticated)");
    expect(profile).toContain("if (hasProfileError)");
    expect(profile).toContain("return <ProfileContent />");
    expect(profile.indexOf("if (hasProfileError)")).toBeLessThan(
      profile.indexOf("return <ProfileContent />"),
    );
    expect(profile).toContain("Conta / identidade");
    expect(profile).toContain("font-serif text-3xl font-semibold");
    expect(profile).toContain("Edição de perfil indisponível");
    expect(profile).not.toContain("text-3xl font-bold tracking-tight");
  });
});
