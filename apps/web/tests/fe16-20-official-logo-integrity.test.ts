import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-16 identidade oficial DZ23", () => {
  it("usa o asset oficial em planos e autenticação", () => {
    const files = [
      "src/routes/planos.tsx",
      "src/routes/auth/login.tsx",
      "src/routes/auth/register.tsx",
      "src/pages/auth/ForgotPasswordPage.tsx",
      "src/pages/auth/ResetPasswordPage.tsx",
      "src/routes/auth/google-callback.tsx",
    ];

    for (const file of files) {
      const source = read(file);
      expect(source, file).toContain('src="/dz23-juridico-logo.webp"');
    }
  });

  it("não usa o ícone ShieldCheck como marca na rota pública de planos", () => {
    const plans = read("src/routes/planos.tsx");

    expect(plans).not.toContain("ShieldCheck");
    expect(plans).toContain('alt="DZ23 Jurídico.IA"');
  });

  it("mantém PWA e structured data apontando para a identidade oficial", () => {
    const root = read("src/routes/__root.tsx");
    const manifest = read("public/manifest.json");

    expect(root).toContain("/dz23-juridico-mark.png");
    expect(root).toContain("/dz23-juridico-logo.webp");
    expect(manifest).toContain("/dz23-pwa-192.png");
    expect(manifest).toContain("/dz23-pwa-512.png");
    expect(manifest).toContain('"type": "image/png"');
    expect(manifest).not.toContain("/favicon.ico");
  });

  it("não reintroduz a marca legada em estados globais de autenticação", () => {
    const root = read("src/routes/__root.tsx");
    const sidebar = read("src/components/layout/SidebarLayout.tsx");

    expect(root).toContain('{ rel: "icon", type: "image/png", href: "/dz23-juridico-mark.png" }');
    expect(sidebar).toContain('src="/dz23-juridico-mark.png"');
    expect(sidebar).toContain('alt="DZ23 Jurídico.IA"');
    expect(sidebar).not.toContain('<ShieldCheck className="mx-auto');
  });

  it("mantém a imagem editorial da hero disponível e referenciada", () => {
    const landing = read("src/routes/index.tsx");

    expect(existsSync(resolve(process.cwd(), "public/dz23-juridico-hero-office.webp"))).toBe(true);
    expect(landing).toContain('src="/dz23-juridico-hero-office.webp"');
    expect(landing).toContain(
      'alt="Mesa de trabalho jurídico com autos, pasta e computador em um escritório contemporâneo"',
    );
  });
});
