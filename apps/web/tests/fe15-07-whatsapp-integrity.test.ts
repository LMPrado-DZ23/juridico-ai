import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-15-07 — integridade estrutural do WhatsApp", () => {
  it("não consulta Supabase nem deriva company_id no serviço ou na rota", () => {
    const route = source("src/routes/whatsapp/index.tsx");
    const service = source("src/services/whatsapp/whatsapp-service.ts");

    for (const content of [route, service]) {
      expect(content).not.toMatch(/@\/integrations\/supabase\/client/);
      expect(content).not.toMatch(/\bsupabase\s*\./);
      expect(content).not.toMatch(/\bcompany_id\b/);
    }
  });

  it("não confirma envio de mensagem com toast de sucesso", () => {
    const hook = source("src/hooks/use-whatsapp.ts");
    const central = source("src/modules/whatsapp/components/WhatsAppCentral.tsx");

    expect(hook).not.toMatch(/toast\.success\s*\(/);
    expect(hook).not.toMatch(/mensagem\s+enviada\s+com\s+sucesso/i);
    expect(central).not.toMatch(/toast\.success\s*\(/);
    expect(central).not.toMatch(/mensagem\s+enviada\s+com\s+sucesso/i);
  });

  it("não mantém ações ou formulário operacional sem contrato", () => {
    const central = source("src/modules/whatsapp/components/WhatsAppCentral.tsx");

    expect(central).not.toContain("Configurar APIs");
    expect(central).not.toContain("Automações");
    expect(central).not.toContain("Enviar via WhatsApp");
    expect(central).toContain("Operação WhatsApp indisponível");
  });

  it("exibe aviso explícito de indisponibilidade e não simula envio", () => {
    const route = source("src/routes/whatsapp/index.tsx");
    const central = source("src/modules/whatsapp/components/WhatsAppCentral.tsx");
    const service = source("src/services/whatsapp/whatsapp-service.ts");

    expect(route).toContain("IntegrationDisabledBanner");
    expect(route).toMatch(/integration\s*=\s*["']WhatsApp["']/);
    expect(central).toContain("Nenhuma instância, mensagem, template, token ou status de entrega");
    expect(service).toMatch(/WhatsApp[\s\S]*indisponível/i);
  });
});
