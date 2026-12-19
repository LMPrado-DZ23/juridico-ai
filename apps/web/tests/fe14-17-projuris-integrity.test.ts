import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "../src");
const read = (relativePath: string) => fs.readFileSync(path.join(root, relativePath), "utf8");

describe("FE-14-17 — Projuris fail-closed", () => {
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
