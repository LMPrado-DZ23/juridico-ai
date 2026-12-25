import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

describe("FE-20-54 páginas públicas: confiança institucional", () => {
  it("mantém hierarquia institucional sem peso visual excessivo", () => {
    const terms = read("src/routes/termos.tsx");
    const privacy = read("src/routes/privacidade.tsx");
    const callback = read("src/routes/auth/google-callback.tsx");

    expect(terms).toContain("Institucional / transparência");
    expect(privacy).toContain("Institucional / proteção de dados");
    for (const source of [terms, privacy]) {
      expect(source).toContain("text-4xl font-semibold tracking-tight");
      expect(source).not.toContain("text-4xl font-bold");
      expect(source).toContain("border-t border-border");
    }
    expect(callback).toContain("rounded-md border border-border bg-card p-6 shadow-none");
  });

  it("preserva conteúdo, metadados e retorno OAuth", () => {
    const terms = read("src/routes/termos.tsx");
    const privacy = read("src/routes/privacidade.tsx");
    const callback = read("src/routes/auth/google-callback.tsx");

    expect(terms).toContain("Política de Privacidade");
    expect(privacy).toContain("dpo@dz23juridico.com.br");
    expect(terms).toContain('name: "robots", content: "index, follow"');
    expect(callback).not.toMatch(/googleOAuth\s*\.completeCallback/);
    expect(callback).toContain("Autorização Google indisponível".normalize("NFC"));
    expect(callback).toContain("window.history.replaceState");
    expect(callback).toContain('to="/auth/login"');
  });
});
