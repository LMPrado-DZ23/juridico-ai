import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

const ROUTE = "src/routes/whatsapp/index.tsx";
const SERVICE = "src/services/whatsapp/whatsapp-service.ts";
const HOOK = "src/hooks/use-whatsapp.ts";
const CENTRAL = "src/modules/whatsapp/components/WhatsAppCentral.tsx";

describe("FE-15-07 — integridade estrutural do WhatsApp", () => {
  it("não consulta Supabase nem deriva company_id no serviço ou na rota", () => {
    const route = source(ROUTE);
    const service = source(SERVICE);

    expect(route).not.toMatch(/@\/integrations\/supabase\/client/);
    expect(route).not.toMatch(/\bsupabase\s*\./);
    expect(route).not.toMatch(/\bcompany_id\b/);

    expect(service).not.toMatch(/@\/integrations\/supabase\/client/);
    expect(service).not.toMatch(/\bsupabase\s*\./);
    expect(service).not.toMatch(/\bcompany_id\b/);
  });

  it("não confirma envio de mensagem com toast de sucesso", () => {
    const hook = source(HOOK);
    const central = source(CENTRAL);

    expect(hook).not.toMatch(/toast\.success\s*\(/);
    expect(hook).not.toMatch(/mensagem\s+enviada\s+com\s+sucesso/i);
    expect(central).not.toMatch(/toast\.success\s*\(/);
    expect(central).not.toMatch(/mensagem\s+enviada\s+com\s+sucesso/i);
  });

  it("mantém desabilitadas as ações visíveis que não possuem handler operacional", () => {
    const central = source(CENTRAL);

    expect(central).toMatch(
      /<Button[\s\S]*?disabled[\s\S]*?>[\s\S]*?Configurar APIs[\s\S]*?<\/Button>/,
    );
    expect(central).toMatch(
      /<Button[\s\S]*?disabled[\s\S]*?>[\s\S]*?Automações[\s\S]*?<\/Button>/,
    );
  });

  it("exibe aviso explícito de indisponibilidade e não simula o envio", () => {
    const route = source(ROUTE);
    const service = source(SERVICE);

    expect(route).toContain("IntegrationDisabledBanner");
    expect(route).toMatch(/integration\s*=\s*["']WhatsApp["']/);
    expect(service).toMatch(/WhatsApp[\s\S]*indisponível/i);
  });
});
