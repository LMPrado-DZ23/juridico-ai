import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "src/pages/auth/LoginPage.tsx"), "utf8");

describe("FE-20-40 login: hierarquia editorial e marca", () => {
  it("mantém um h1 visível e evita a tipografia SaaS superpesada", () => {
    expect(source).toContain(
      '<h1 className="text-2xl font-semibold tracking-tight text-slate-900">',
    );
    expect(source).not.toContain('className="sr-only">Entrar no DZ23 Jurídico.IA</h1>');
    expect(source).not.toContain("font-black tracking-tighter");
  });

  it("preserva o asset oficial em um contêiner de autenticação discreto", () => {
    expect(source).toContain('src="/dz23-juridico-logo.webp"');
    expect(source).toContain("border-slate-200 shadow-sm");
    expect(source).not.toContain("shadow-xl border-none");
  });
});
