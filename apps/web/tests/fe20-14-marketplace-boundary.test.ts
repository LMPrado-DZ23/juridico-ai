import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-20-14 fronteira fail-closed do marketplace", () => {
  it("não anuncia catálogo nem executa instalação sem contrato autorizado", () => {
    const page = read("src/modules/marketplace/pages/MarketplacePage.tsx");
    const route = read("src/routes/marketplace/index.tsx");

    expect(page).toContain("Marketplace indisponível neste ambiente");
    expect(page).toContain("contrato FastAPI tenant-scoped");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("company_id");
    expect(page).not.toContain("useQuery");
    expect(page).not.toContain("handleInstall");
    expect(page).not.toContain("install_count");
    expect(route).not.toContain("supabase");
    expect(route).not.toContain("beforeLoad");
  });
});
