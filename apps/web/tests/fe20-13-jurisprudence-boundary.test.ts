import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(
  resolve(process.cwd(), "src/modules/jurisprudence/pages/JurisprudencePage.tsx"),
  "utf8",
);

describe("FE-20-13 — fronteira fail-closed da jurisprudência", () => {
  it("não consulta fontes nem deriva tenant sem contrato autorizado", () => {
    expect(page).toContain("Pesquisa jurídica indisponível neste ambiente");
    expect(page).toContain("contrato FastAPI tenant-scoped");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("sofia-rag-engine");
    expect(page).not.toContain("company_id");
    expect(page).not.toContain("useQuery");
  });
});
