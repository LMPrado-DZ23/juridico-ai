import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-14-16 — planos e checkout fail-closed sem contrato", () => {
  it("não acessa Supabase nem deriva tenant na rota, página ou serviço", () => {
    const files = [
      source("src/routes/configuracoes/planos/index.tsx"),
      source("src/modules/finance/pages/PricingPage.tsx"),
      source("src/modules/core/services/billingService.ts"),
    ];

    for (const content of files) {
      expect(content).not.toMatch(/@\/integrations\/supabase\/client/);
      expect(content).not.toMatch(/\bsupabase\s*\./);
      expect(content).not.toMatch(/\bcompany_id\b/);
    }
  });

  it("não confirma plano, preço, assinatura ou checkout como reais", () => {
    const page = source("src/modules/finance/pages/PricingPage.tsx");
    const service = source("src/modules/core/services/billingService.ts");

    expect(page).toContain("Planos e assinatura indisponíveis");
    expect(page).toContain('role="status"');
    expect(page).toContain("Nenhum plano, preço, benefício, assinatura atual, checkout");
    expect(page).not.toMatch(
      /Assinar Agora|Começar Grátis|MAIS POPULAR|Segurança de Nível Bancário/,
    );
    expect(page).not.toMatch(/toast\.(success|info)\s*\(/);
    expect(service).toContain("BillingUnavailableError");
  });

  it("não executa redirecionamento ou janela de checkout no frontend", () => {
    const page = source("src/modules/finance/pages/PricingPage.tsx");
    const service = source("src/modules/core/services/billingService.ts");

    expect(page).not.toMatch(/window\.location|location\.href|createCheckout/);
    expect(service).not.toMatch(/stripe-checkout|functions\.invoke/);
  });

  it("não mantém superfícies adjacentes de assinatura com dados ou status fictícios", () => {
    const companyPage = source("src/routes/minha-empresa.tsx");
    const settingsPage = source("src/routes/configuracoes/index.tsx");

    expect(companyPage).not.toContain("subscription_usage_stats");
    expect(companyPage).not.toContain("Assinatura Verificada");
    expect(companyPage).toContain("Status não verificado");
    expect(companyPage).toContain("Plano e assinatura indisponíveis");
    expect(existsSync(resolve(process.cwd(), "src/services/health-audit.ts"))).toBe(false);
    const legacySettings = source("src/components/legacy/LegacySettingsPage.tsx");
    expect(settingsPage).toMatch(
      /surface === undefined \|\| surface === "" \|\| surface === "web" \? \(\s*<LegacySettingsPage \/>\s*\) : \(\s*<ProgramSettingsPage \/>/,
    );
    expect(settingsPage).toContain("import.meta.env.VITE_PRODUCT_SURFACE");
    expect(settingsPage).toContain("Alterações administrativas estão pausadas.");
    expect(settingsPage).not.toMatch(/Assinar Agora|Começar Grátis|createCheckout/);
    expect(legacySettings).toContain('TabsContent value="planos"');
    expect(legacySettings).toContain('to="/configuracoes/planos"');
    expect(legacySettings).toContain(
      "Planos, faturas, limites e checkout permanecem indisponíveis",
    );
    expect(legacySettings).toContain("assinatura tenant-scoped");
    expect(source("src/routes/configuracoes/planos/index.tsx")).toContain("component: PricingPage");
    expect(source("src/modules/core/services/billingService.ts")).toContain("tenant-scoped");
    expect(settingsPage).not.toContain("faça upgrade para liberar mais seats");
  });
});
