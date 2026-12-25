import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(file: string): string {
  return readFileSync(resolve(process.cwd(), file), "utf8");
}

describe("FE-04-16 identidade oficial DZ23", () => {
  it("usa o asset oficial em autenticação e nas superfícies públicas compartilhadas", () => {
    const files = [
      "src/components/public/PublicPageShell.tsx",
      "src/components/public/PublicFooter.tsx",
      "src/routes/index.tsx",
      "src/pages/auth/LoginPage.tsx",
      "src/pages/auth/RegisterPage.tsx",
      "src/pages/auth/ForgotPasswordPage.tsx",
      "src/pages/auth/ResetPasswordPage.tsx",
      "src/routes/auth/google-callback.tsx",
    ];
    for (const file of files) {
      const source = read(file);
      expect(source, file).toContain('src="/dz23-juridico-logo.webp"');
      expect(source, file).toContain('alt="DZ23 Jurídico.IA"');
    }
  });

  it("encaminha planos à página com marca oficial no cabeçalho compartilhado", () => {
    expect(read("src/routes/planos.tsx")).toContain('redirect({ to: "/precos", replace: true })');
    expect(read("src/routes/precos.tsx")).toContain("<PublicPageShell>");
    const shell = read("src/components/public/PublicPageShell.tsx");
    expect(shell).toContain('aria-label="DZ23 Jurídico.IA — início"');
    expect(shell).not.toContain("ShieldCheck");
  });

  it("mantém PWA e structured data apontando para a identidade oficial", () => {
    const root = read("src/routes/__root.tsx");
    const manifest = JSON.parse(read("public/manifest.json"));
    expect(root).toContain('href: "/dz23-juridico-mark.png"');
    expect(root).toContain('href: "/dz23-pwa-180.png"');
    expect(root).toContain('logo: "https://www.dz23juridico.com.br/dz23-juridico-logo.webp"');
    expect(manifest.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/dz23-pwa-192.png", sizes: "192x192", type: "image/png" }),
        expect.objectContaining({ src: "/dz23-pwa-512.png", sizes: "512x512", type: "image/png" }),
      ]),
    );
    expect(JSON.stringify(manifest)).not.toContain("/favicon.ico");
  });

  it("serve ícones por finalidade com budgets de tamanho", () => {
    const budgets = [
      ["public/dz23-pwa-180.png", 15 * 1024],
      ["public/dz23-pwa-192.png", 15 * 1024],
      ["public/dz23-pwa-512.png", 60 * 1024],
      ["public/dz23-juridico-mark.png", 128 * 1024],
      ["public/dz23-juridico-logo.webp", 100 * 1024],
    ] as const;
    for (const [file, maxBytes] of budgets) {
      const asset = resolve(process.cwd(), file);
      expect(existsSync(asset), file).toBe(true);
      expect(statSync(asset).size, file).toBeLessThan(maxBytes);
    }
  });

  it("preserva marca e texto alternativo na sessão e na barra lateral", () => {
    const sidebar = read("src/components/layout/SidebarLayout.tsx");
    expect(sidebar).toContain('src="/dz23-juridico-mark.png"');
    expect(sidebar).toContain('src="/dz23-juridico-logo.webp"');
    expect(sidebar).toContain('alt="DZ23 Jurídico.IA"');
    expect(sidebar).not.toContain('<ShieldCheck className="mx-auto');
  });

  it("mantém a apresentação editorial e identifica o exemplo da landing", () => {
    const landing = read("src/routes/index.tsx");
    expect(landing).toContain('src="/dz23-juridico-logo.webp"');
    expect(landing).toContain("font-serif");
    expect(landing).toContain("<CasePreview />");
    expect(landing).toContain("Exemplo · caso sintético");
    expect(landing).toContain("Revisão humana por padrão");
    expect(landing).toContain("<PublicFooter />");
  });
});
