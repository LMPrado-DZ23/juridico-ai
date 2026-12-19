import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "src/modules/ai/pages/SofiaPage.tsx"), "utf8");

describe("FE-04-11 Sofia conversacional com linguagem jurídica", () => {
  it("remove a estética de chatbot genérico e preserva a revisão humana", () => {
    expect(page).toContain("Assistência / análise jurídica");
    expect(page).toContain("revisão humana");
    expect(page).toContain("rounded-md");
    expect(page).toContain("As respostas dependem do serviço autorizado");
    expect(page).not.toContain("rounded-2xl");
    expect(page).not.toContain("rounded-xl");
    expect(page).not.toContain("backdrop-blur");
    expect(page).not.toContain("bg-gradient");
    expect(page).not.toContain("animate-bounce");
    expect(page).not.toContain("Sofia Core v1.0");
  });

  it("não permite envio de mensagens sem conexão", () => {
    expect(page).toContain("useOnlineStatus");
    expect(page).toContain("Sofia indisponível offline");
    expect(page).toContain("Nenhuma consulta ou mensagem foi enviada sem conexão");
    expect(page).toContain("disabled={!online");
  });
});
