import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "src/modules/ai/pages/SofiaPage.tsx"), "utf8");

describe("FE-04-11 Sofia conversacional com linguagem jurídica", () => {
  it("mantém uma superfície editorial sóbria e fail-closed", () => {
    expect(page).toContain("Sofia Chat indisponível neste ambiente");
    expect(page).toContain("gateway FastAPI tenant-scoped");
    expect(page).toContain("rounded-md");
    expect(page).toContain("Nenhuma conversa, mensagem, memória ou chamada de modelo foi iniciada");
    expect(page).not.toContain("rounded-2xl");
    expect(page).not.toContain("rounded-xl");
    expect(page).not.toContain("backdrop-blur");
    expect(page).not.toContain("bg-gradient");
    expect(page).not.toContain("animate-bounce");
    expect(page).not.toContain("Sofia Core v1.0");
  });

  it("não expõe controles de envio sem contrato operacional", () => {
    expect(page).not.toContain("useOnlineStatus");
    expect(page).not.toContain("sendMessage");
    expect(page).not.toContain("supabase.functions.invoke");
    expect(page).not.toContain("disabled={!online");
  });
});
