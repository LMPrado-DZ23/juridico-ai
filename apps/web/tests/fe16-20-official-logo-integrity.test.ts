import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(file: string): string {
  return readFileSync(resolve(process.cwd(), file), "utf8");
}

describe("FE-04-16 identidade oficial DZ23", () => {
  it("preserva os contornos e usa somente os tons azuis nas variantes SVG", () => {
    const light = read("public/dz23-brand.svg");
    const dark = read("public/dz23-brand-dark.svg");
    const mark = read("public/dz23-brand-mark.svg");
    for (const svg of [light, dark]) {
      expect(svg).toContain('viewBox="0 0 2086 660"');
      expect(svg).toContain('fill-rule="evenodd"');
      expect(svg).not.toMatch(/#(?:[89ab][0-9a-f][0-9a-f]{4}|[0-9a-f]{2}46e5)/i);
    }
    expect(light).toContain('fill="#10263a"');
    expect(light).toContain('fill="#245cdb"');
    expect(dark).toContain('fill="#e5edf7"');
    expect(dark).toContain('fill="#79a5ff"');
    expect(mark).toContain('fill="#10263a"');
    expect(light.match(/ d="([^"]+)"/g)).toEqual(dark.match(/ d="([^"]+)"/g));
  });
  it("usa o asset oficial em autenticação e nas superfícies públicas compartilhadas", () => {
    const files = [
      "src/components/public/PublicHeader.tsx",
      "src/components/public/PublicFooter.tsx",
      "src/pages/auth/LoginPage.tsx",
      "src/pages/auth/RegisterPage.tsx",
      "src/pages/auth/ForgotPasswordPage.tsx",
      "src/pages/auth/ResetPasswordPage.tsx",
      "src/routes/auth/google-callback.tsx",
    ];
    for (const file of files) {
      const source = read(file);
      const asset =
        file.includes("pages/auth/") || file.includes("routes/auth/")
          ? "/dz23-juridico-logo.webp"
          : file.includes("PublicFooter")
            ? "/dz23-brand-dark.svg"
            : "/dz23-brand.svg";
      expect(source, file).toContain(`src="${asset}"`);
      expect(source, file).toContain('alt="DZ23 Jurídico.IA"');
    }
  });

  it("encaminha planos à página com marca oficial no cabeçalho compartilhado", () => {
    expect(read("src/routes/planos.tsx")).toContain(
      'redirect({ to: "/precos", replace: true, statusCode: 301 })',
    );
    expect(read("src/routes/precos.tsx")).toContain("<PublicPageShell>");
    const shell = read("src/components/public/PublicPageShell.tsx");
    const header = read("src/components/public/PublicHeader.tsx");
    expect(shell).toContain("<PublicHeader />");
    expect(header).toContain('alt="DZ23 Jurídico.IA"');
    expect(header).not.toContain("ShieldCheck");
  });

  it("mantém PWA e structured data apontando para a identidade oficial", () => {
    const root = read("src/routes/__root.tsx");
    const manifest = JSON.parse(read("public/manifest.json"));
    expect(root).toContain('href: "/dz23-juridico-mark.png"');
    expect(root).toContain('href: "/dz23-pwa-180.png"');
    expect(root).toContain("logo: `${PUBLIC_SITE_ORIGIN}/dz23-juridico-logo.webp`");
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
    expect(sidebar).toContain('src="/dz23-brand-mark.svg"');
    expect(sidebar).toContain('src="/dz23-brand.svg"');
    expect(sidebar).toContain('alt="DZ23 Jurídico.IA"');
    expect(sidebar).not.toContain('<ShieldCheck className="mx-auto');
  });

  it("mantém a apresentação editorial e identifica o exemplo da landing", () => {
    const landing = read("src/routes/index.tsx");
    expect(landing).toContain("<PublicHeader />");
    expect(read("src/components/public/PublicHeader.tsx")).toContain('src="/dz23-brand.svg"');
    expect(landing).toContain("font-serif");
    expect(landing).toContain("<CasePreview />");
    expect(landing).toContain("Exemplo · caso sintético");
    expect(landing).toContain("Revisão humana por padrão");
    expect(landing).toContain("<PublicFooter />");
  });
});
