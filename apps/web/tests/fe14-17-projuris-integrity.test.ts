import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "../src");
const read = (relativePath: string) => fs.readFileSync(path.join(root, relativePath), "utf8");

describe("FE-14-17 — Projuris fail-closed", () => {
  it("não mantém serviços legados sem consumidores", () => {
    expect(
      existsSync(resolve(process.cwd(), "src/modules/integrations/services/projuris-api.ts")),
    ).toBe(false);
    expect(
      existsSync(resolve(process.cwd(), "src/modules/integrations/services/projuris-sync.ts")),
    ).toBe(false);
  });
  it("não expõe Supabase nem company_id na rota e página da integração", () => {
    const route = read("routes/configuracoes/projuris-adv/index.tsx");
    const page = read("modules/integrations/pages/ProjurisIntegration.tsx");

    expect(route).not.toMatch(/supabase|company_id/);
    expect(page).not.toMatch(
      /supabase|company_id|ProjurisSyncService|toast\.success|Sincronizar Agora|Salvar Configurações/,
    );
  });

  it("declara indisponibilidade e não solicita credenciais", () => {
    const page = read("modules/integrations/pages/ProjurisIntegration.tsx");

    expect(page).toMatch(/Projuris ADV indisponível/);
    expect(page).toMatch(/Nenhuma credencial é solicitada/);
    expect(page).toMatch(/tenant-scoped/);
  });
});
