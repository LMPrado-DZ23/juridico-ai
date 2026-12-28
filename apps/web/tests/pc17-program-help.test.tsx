import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProgramHelp } from "@/modules/help/ProgramHelp";

afterEach(cleanup);

describe("PC17 ajuda local", () => {
  it("mostra tópicos e permite buscar sem diferenciar acentos ou maiúsculas", () => {
    render(<ProgramHelp />);
    expect(screen.getByRole("heading", { name: "Como podemos ajudar?" })).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar na ajuda" }), {
      target: { value: "CONFERIR PAGINA ILEGIVEL" },
    });
    expect(screen.getByRole("status").textContent).toContain("1 tópico encontrado");
    expect(screen.getByRole("button", { name: "Conferir página ilegível" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ligar uma IA" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByRole("button", { name: "Ligar uma IA" })).toBeTruthy();
  });

  it("informa busca vazia e recupera os tópicos", () => {
    render(<ProgramHelp />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzzinexistente" } });
    expect(screen.getByText(/Nenhum tópico encontrado/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByRole("button", { name: "Enviar os autos" })).toBeTruthy();
  });

  it("usa botões focáveis com estado expandido e painel associado", () => {
    render(<ProgramHelp />);
    const topic = screen.getByRole("button", { name: "Enviar os autos" });
    topic.focus();
    expect(document.activeElement).toBe(topic);
    expect(topic.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(topic);
    expect(topic.getAttribute("aria-expanded")).toBe("true");
    const panel = document.getElementById(topic.getAttribute("aria-controls")!);
    expect(panel?.hidden).toBe(false);
    expect(within(panel!).getByText(/Abra o caso correto/)).toBeTruthy();
    fireEvent.click(topic);
    expect(panel?.hidden).toBe(true);
  });

  it("mostra orientação de suporte sem enviar dados", () => {
    render(<ProgramHelp />);
    const button = screen.getByRole("button", { name: "Ver orientações de suporte" });
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/Esta tela não envia dados/)).toBeTruthy();
  });
});
