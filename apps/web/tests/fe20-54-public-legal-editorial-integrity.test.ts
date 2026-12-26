import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");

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

  it("preserva conteúdo, metadados, canal do titular e retorno OAuth", () => {
    const terms = read("src/routes/termos.tsx");
    const privacy = read("src/routes/privacidade.tsx");
    const footer = read("src/components/public/PublicFooter.tsx");
    const contact = read("src/lib/public-contact.ts");
    const callback = read("src/routes/auth/google-callback.tsx");

    expect(terms).toContain("Política de Privacidade");
    expect(terms).toContain('to="/privacidade"');
    expect(privacy).toContain("Direitos do Titular");
    expect(privacy).toContain('href="mailto:suporte@dz23juridico.com.br"');
    expect(footer).toContain('["/privacidade", "Privacidade"]');
    expect(footer).toContain("Canal do titular");
    expect(footer).toContain("mailto:${SUPPORT_EMAIL}?subject=Privacidade");
    expect(contact).toContain('SUPPORT_EMAIL = "suporte@dz23juridico.com.br"');
    expect(terms).toContain('name: "robots", content: "index, follow"');
    expect(privacy).toContain('name: "robots", content: "index, follow"');
    expect(callback).not.toMatch(/googleOAuth\s*\.completeCallback/);
    expect(callback).toContain("Autorização Google indisponível");
    expect(callback).toContain("window.history.replaceState");
    expect(callback).toContain('to="/auth/login"');
  });
});

it("exige consentimento antes de preparar o contato do piloto", () => {
  const pilot = read("src/routes/piloto.tsx");
  expect(pilot).toContain('to="/privacidade"');
  const checkbox = pilot.match(
    /<input\b(?=[^>]*\btype="checkbox")(?=[^>]*\bname="consentimento")[^>]*>/,
  );
  expect(checkbox).not.toBeNull();
  expect(checkbox?.[0]).toMatch(/\srequired(?:\s|\/?>)/);
  expect(pilot).toContain("consentimento: z.literal(true)");
  expect(pilot).toContain('consentimento: data.get("consentimento") === "on"');
  expect(pilot).toContain("PilotFormSchema.safeParse(");
  expect(pilot).toContain("const current = validateCurrent()");
  expect(pilot).toMatch(/if \(!current\) \{\s*event\.preventDefault\(\);/);
});
