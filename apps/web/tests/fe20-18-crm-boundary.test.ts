import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-20-18 fronteira fail-closed do CRM", () => {
  it("protege lista e detalhe e remove operações legadas sem consumidores", () => {
    const list = read("src/modules/crm/pages/CRMPage.tsx");
    const detail = read("src/modules/crm/pages/ClientDetailsPage.tsx");

    expect(list).toContain('permission="crm.view"');
    expect(list).toContain("CRM indisponível neste ambiente");
    expect(list).toContain("contrato FastAPI tenant-scoped");
    expect(list).not.toContain("useClients");
    expect(list).not.toContain("ClientFormDialog");
    expect(list).not.toContain("supabase");
    expect(detail).toContain('permission="crm.view"');
    expect(detail).toContain("Detalhe de cliente indisponível neste ambiente");
    expect(detail).not.toContain("useClient");
    expect(detail).not.toContain("supabase");
    expect(existsSync(resolve(process.cwd(), "src/modules/crm/services/crm-service.ts"))).toBe(
      false,
    );
    const crmHook = read("src/modules/crm/hooks/use-crm.ts");
    expect(crmHook).toContain("enabled: false");
    expect(crmHook).not.toContain("supabase");
  });
});
