import { readFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-12 pesquisa jurídica e comunicação sem padrão SaaS genérico", () => {
  it("usa identidade editorial na pesquisa de jurisprudência", () => {
    const page = read("src/modules/jurisprudence/pages/JurisprudencePage.tsx");

    expect(page).toContain("Pesquisa / Fundamentação");
    expect(page).toContain("Pesquisa jurídica indisponível neste ambiente");
    expect(page).toContain("contrato FastAPI tenant-scoped");
    expect(page).toContain("Nenhuma consulta, histórico, favorito, fonte ou análise");
    expect(page).toContain("rounded-md");
    expect(page).not.toContain("Sofia Legal Research Ativo");
    expect(page).not.toContain("rounded-3xl");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("sofia-rag-engine");
  });

  it("retira bolhas e sombras de chatbot da central de comunicação", () => {
    const route = read("src/routes/ia/index.tsx");
    expect(route).toContain("rounded-none border-b-2");
    expect(route).not.toContain("animate-in fade-in");
    expect(route).not.toContain("rounded-xl border cursor-pointer");
    expect(existsSync(resolve(process.cwd(), "src/modules/ai/components/ChatWindow.tsx"))).toBe(
      false,
    );
    expect(existsSync(resolve(process.cwd(), "src/modules/ai/hooks/useAI.ts"))).toBe(false);
    expect(existsSync(resolve(process.cwd(), "src/modules/ai/services/aiService.ts"))).toBe(false);
  });
});
