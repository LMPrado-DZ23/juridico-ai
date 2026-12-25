import { describe, expect, it } from "vitest";
import {
  PUBLIC_SITE_ORIGIN,
  SUPPORT_EMAIL,
  whatsappContactUrl,
  whatsappPilotUrl,
} from "../src/lib/public-contact";

describe("contato público", () => {
  it("identifica o projeto e a página no WhatsApp", () => {
    const url = new URL(whatsappContactUrl("/ajuda"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5561981003000");
    expect(url.searchParams.get("text")).toContain("site DZ23 Jurídico.IA");
    expect(url.searchParams.get("text")).toContain("página /ajuda");
    expect(PUBLIC_SITE_ORIGIN).toBe("https://dz23juridico.com.br");
    expect(SUPPORT_EMAIL).toBe("suporte@dz23juridico.com.br");
  });

  it("não envia rotas privadas nem parâmetros na mensagem", () => {
    const message = new URL(whatsappContactUrl("/processos/123?token=segredo")).searchParams.get(
      "text",
    );
    expect(message).toContain("página /.");
    expect(message).not.toContain("segredo");
  });

  it("prepara a solicitação de piloto com origem e campos codificados", () => {
    const url = new URL(
      whatsappPilotUrl({
        nome: "Ana & Bia",
        escritorio: "Exemplo",
        email: "ana@example.test",
        area: "Cível",
        tamanho: "Individual",
      }),
    );
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5561981003000");
    expect(url.searchParams.get("text")).toContain("página /piloto");
    expect(url.searchParams.get("text")).toContain("Ana & Bia");
    expect(url.searchParams.get("text")).toContain("ana@example.test");
  });
});
