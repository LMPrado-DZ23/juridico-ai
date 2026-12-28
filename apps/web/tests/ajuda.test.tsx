import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AjudaPage, Route } from "@/routes/ajuda";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const original = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...original,
    Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
      <a href={to}>{children}</a>
    ),
  };
});

afterEach(cleanup);

describe("Central de Ajuda pública", () => {
  it("apresenta as nove telas e os guias públicos", () => {
    render(<AjudaPage />);
    for (const name of [
      "Lista de casos",
      "Ficha do caso",
      "Upload e inventário",
      "Matriz de provas",
      "Sala de debate",
      "Editor de minuta",
      "Fila de aprovação",
      "Painel administrativo",
      "Auditoria",
    ]) {
      expect(screen.getByText(name, { selector: "summary" })).toBeInTheDocument();
    }
    for (const title of ["Primeiros passos", "Perguntas frequentes", "Segurança e LGPD"]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Política de Privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  it("busca sem acentos, combina termos e permite limpar resultados vazios", () => {
    render(<AjudaPage />);
    const search = screen.getByRole("searchbox", { name: "Buscar na ajuda" });
    fireEvent.change(search, { target: { value: "upload inventario" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 resposta encontrada");
    expect(screen.getByText("Upload e inventário", { selector: "summary" })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "inexistente" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum resultado");
    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(search).toHaveValue("");
    expect(screen.getByText("Auditoria", { selector: "summary" })).toBeInTheDocument();
  });

  it("define indexação e canonical públicos", async () => {
    const head = await Route.options.head?.({} as never);
    expect(head?.meta).toContainEqual({ name: "robots", content: "index, follow" });
    expect(head?.links).toContainEqual({
      rel: "canonical",
      href: "https://www.dz23juridico.com.br/ajuda",
    });
  });
});
