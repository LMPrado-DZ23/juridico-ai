import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

describe("FE-20-42 recuperação de acesso: consistência editorial", () => {
  it("mantém títulos sem o padrão visual legado nas duas superfícies", () => {
    const forgot = read("src/pages/auth/ForgotPasswordPage.tsx");
    const reset = read("src/pages/auth/ResetPasswordPage.tsx");

    expect(forgot).toContain(
      '<h1 className="text-2xl font-semibold tracking-tight text-slate-900">Recuperar senha</h1>',
    );
    expect(reset).toContain(
      '<h1 className="text-2xl font-semibold tracking-tight text-slate-900">Nova senha</h1>',
    );
    for (const source of [forgot, reset]) {
      expect(source).not.toContain("bg-muted/40");
      expect(source).not.toContain("<CardTitle");
    }
  });

  it("preserva os fluxos Supabase e navegação de recuperação", () => {
    const forgot = read("src/pages/auth/ForgotPasswordPage.tsx");
    const reset = read("src/pages/auth/ResetPasswordPage.tsx");

    expect(forgot).toContain("supabase.auth.resetPasswordForEmail");
    expect(forgot).toContain('navigate({ to: "/auth/login" })');
    const recovery = read("src/services/auth/password-recovery.ts");
    expect(reset).toContain("beginPasswordRecovery()");
    expect(reset).toContain("updateRecoveredPassword(password)");
    expect(reset).toContain('recovery !== "ready"');
    expect(recovery).toContain("client.auth.updateUser({ password })");
    expect(recovery).toContain("client.auth.verifyOtp");
    expect(recovery).toContain("client.auth.getUser");
    expect(recovery).toContain("persistSession: false");
    expect(reset).toContain('navigate({ to: "/auth/login", replace: true })');
  });
});
