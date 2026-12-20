import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "src");

describe("FE-20-23: Central de comunicação sem chatbot legado", () => {
  it("mantém a rota editorial e sem integrações client-side órfãs", () => {
    const route = readFileSync(resolve(root, "routes/ia/index.tsx"), "utf8");

    expect(route).toContain("Central de comunicação");
    expect(route).toContain("Serviço indisponível neste ambiente");
    expect(route).toContain("contrato FastAPI tenant-scoped");
    expect(route).not.toMatch(/ChatWindow|useAI|aiService|supabase|sofia-rag-engine/);
  });

  it("não deixa o bundle-fonte carregar o chat Supabase legado", () => {
    expect(existsSync(resolve(root, "modules/ai/components/ChatWindow.tsx"))).toBe(false);
    expect(existsSync(resolve(root, "modules/ai/hooks/useAI.ts"))).toBe(false);
    expect(existsSync(resolve(root, "modules/ai/services/aiService.ts"))).toBe(false);
  });
});
