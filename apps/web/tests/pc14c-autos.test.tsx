import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AutosViewer,
  type AutosLeitura,
} from "../src/modules/legal-process/components/AutosViewer";
import { ApiClientError } from "../src/services/api-client";

afterEach(cleanup);

function criarLeitura(): AutosLeitura {
  return {
    indice: vi.fn(async () => ({
      versao: "v1",
      totalPaginas: 10000,
      incompletos: true,
      referencias: [{ id: "r1", versao: "v1", pagina: 2, inicio: 0, fim: 5, trecho: "Texto" }],
    })),
    pagina: vi.fn(async (_id: string, versao: string, pagina: number) => ({
      versao,
      pagina,
      texto: "Texto sintético <script>alert(1)</script>",
      ocrConfianca: 0.5,
    })),
  };
}

describe("leitura dos autos PC14c", () => {
  it("mantém a indisponibilidade sem transporte autorizado", () => {
    render(<AutosViewer processId="caso-sintetico" />);
    expect(screen.getByText(/Visualizador de autos indisponível/)).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("carrega uma página por vez e destaca a referência correspondente", async () => {
    const leitura = criarLeitura();
    const { container } = render(<AutosViewer processId="caso-sintetico" leitura={leitura} />);
    await screen.findByText(/OCR de baixa confiança/);
    expect(leitura.pagina).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Autos incompletos/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Página 2 · r1/ }));
    await waitFor(() => expect(container.querySelector("mark")).toHaveTextContent("Texto"));
    expect(container.querySelector("mark")).toHaveFocus();
    expect(screen.getByText(/Referência r1, página 2, trecho localizado/)).toHaveAttribute(
      "role",
      "status",
    );
    expect(leitura.pagina).toHaveBeenCalledTimes(2);
    expect(container.querySelector("script")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    await screen.findByText("Página 1 de 10000");
  });

  it("não destaca trecho divergente", async () => {
    const leitura = criarLeitura();
    leitura.indice = async () => ({
      versao: "v1",
      totalPaginas: 2,
      incompletos: false,
      referencias: [{ id: "r2", versao: "v1", pagina: 2, inicio: 0, fim: 5, trecho: "Outro" }],
    });
    const { container } = render(<AutosViewer processId="caso-sintetico" leitura={leitura} />);
    await screen.findByRole("button", { name: /Página 2 · r2/ });
    const botao = screen.getByRole("button", { name: /Página 2 · r2/ });
    botao.focus();
    fireEvent.click(botao);
    await screen.findByText(/não corresponde ao texto/);
    expect(container.querySelector("mark")).toBeNull();
    expect(botao).toHaveFocus();
    expect(screen.queryByText(/trecho localizado/)).not.toBeInTheDocument();
  });

  it.each([
    ["forbidden", /não tem permissão/],
    ["unauthorized", /sessão expirou/],
    ["offline", /Sem conexão/],
  ] as const)("mostra o estado %s sem conteúdo", async (kind, mensagem) => {
    const leitura = criarLeitura();
    leitura.indice = vi.fn(async () => {
      throw new ApiClientError(kind, "Falha");
    });
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(mensagem);
    expect(leitura.pagina).not.toHaveBeenCalled();
  });

  it("mostra índice vazio sem solicitar páginas", async () => {
    const leitura = criarLeitura();
    leitura.indice = async () => ({
      versao: "v1",
      totalPaginas: 0,
      referencias: [],
      incompletos: false,
    });
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} />);
    await screen.findByText("Nenhuma página disponível.");
    expect(leitura.pagina).not.toHaveBeenCalled();
  });

  it("recusa página de outra versão", async () => {
    const leitura = criarLeitura();
    leitura.pagina = async () => ({
      versao: "v2",
      pagina: 1,
      texto: "Não exibir",
      ocrConfianca: null,
    });
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} />);
    await screen.findByRole("alert");
    expect(screen.queryByText("Não exibir")).not.toBeInTheDocument();
  });
});
