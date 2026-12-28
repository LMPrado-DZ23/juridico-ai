import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PublicFooter } from "../src/components/public/PublicFooter";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
  useRouterState: () => "/ajuda",
}));

describe("contatos no rodapé público", () => {
  it("mostra ícones acessíveis e mantém os destinos sem exibir os dados de contato", () => {
    const html = renderToStaticMarkup(<PublicFooter />);
    expect(html).toContain('aria-label="Enviar e-mail ao suporte"');
    expect(html).toContain('aria-label="WhatsApp de contato (abre em nova aba)"');
    expect(html).toContain('href="mailto:suporte@dz23juridico.com.br"');
    expect(html).toContain("https://wa.me/5561981003000?text=");
    expect(decodeURIComponent(html)).toContain("página /ajuda");
    expect(html).not.toMatch(/>\s*suporte@dz23juridico\.com\.br\s*</);
    expect(html).not.toContain("+55 61 98100-3000");
  });
});
