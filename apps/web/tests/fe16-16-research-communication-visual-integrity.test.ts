import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-12 pesquisa jurídica e comunicação sem padrão SaaS genérico", () => {
  it("usa identidade editorial na pesquisa de jurisprudência", () => {
    const page = read("src/modules/jurisprudence/pages/JurisprudencePage.tsx");
    const central = read("src/modules/jurisprudence/components/LegalResearchCentral.tsx");

    expect(page).toContain("Pesquisa / Fundamentação");
    expect(page).toContain("Serviço condicionado ao backend");
    expect(page).toContain("rounded-none border-b-2");
    expect(page).not.toContain("Sofia Legal Research Ativo");
    expect(page).not.toContain("rounded-3xl");
    expect(central).toContain("Consulta autorizada");
    expect(central).toContain("font-serif text-2xl");
    expect(central).toContain("fundamentação");
    expect(central).not.toContain("rounded-3xl");
    expect(central).not.toContain("rounded-2xl");
  });

  it("retira bolhas e sombras de chatbot da central de comunicação", () => {
    const route = read("src/routes/ia/index.tsx");
    const chat = read("src/modules/ai/components/ChatWindow.tsx");

    expect(route).toContain("rounded-none border-b-2");
    expect(route).not.toContain("animate-in fade-in");
    expect(route).not.toContain("rounded-xl border cursor-pointer");
    expect(chat).toContain("rounded-md p-3 text-sm");
    expect(chat).not.toContain("rounded-2xl");
    expect(chat).not.toContain("rounded-full bg-background");
  });
});
