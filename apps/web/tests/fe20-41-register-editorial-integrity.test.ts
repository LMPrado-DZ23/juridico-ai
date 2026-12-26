import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const routePath = path.resolve(process.cwd(), "src/pages/auth/RegisterPage.tsx");

describe("FE-20-41 cadastro: hierarquia editorial e marca", () => {
  it("mantém um título sem o padrão visual pesado de template", () => {
    const source = fs.readFileSync(routePath, "utf8");

    expect(source).toContain(
      '<h1 className="text-2xl font-semibold tracking-tight text-slate-900">Criar conta</h1>',
    );
    expect(source).not.toContain("font-black tracking-tighter");
    expect(source).not.toContain("shadow-xl border-none");
    expect(source).not.toContain("bg-muted/40");
  });

  it("preserva a marca oficial e os contratos de cadastro e convite", () => {
    const source = fs.readFileSync(routePath, "utf8");

    expect(source).toContain('src="/dz23-juridico-logo.webp"');
    expect(source).toContain("supabase.auth.signUp");
    expect(source).toContain("Convite indisponível");
    expect(source).toContain(
      "Este convite ainda não pode ser validado e consumido pelo serviço autorizado.",
    );
    expect(source).toContain("if (token || awaitingConfirmation)");
    expect(source).toContain(
      "verifyLegacySession(data.session.user.id, isCurrent, data.session.access_token)",
    );
    expect(source).not.toContain('from("user_invites"');
  });
});
