import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  it("recarrega o índice quando o escopo muda mesmo com o mesmo transporte", async () => {
    const leitura = criarLeitura();
    const view = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="a" />,
    );
    await screen.findByText("Versão v1");
    view.rerender(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="b" />);
    await waitFor(() => expect(leitura.indice).toHaveBeenCalledTimes(2));
    await screen.findByText("Versão v1");
    expect(leitura.pagina).toHaveBeenCalledTimes(2);
  });

  it("ignora índice tardio após mudar o escopo do mesmo transporte", async () => {
    const leitura = criarLeitura();
    let concluir!: (value: Awaited<ReturnType<AutosLeitura["indice"]>>) => void;
    const antigo = new Promise<Awaited<ReturnType<AutosLeitura["indice"]>>>((resolve) => {
      concluir = resolve;
    });
    leitura.indice = vi
      .fn()
      .mockImplementationOnce(() => antigo)
      .mockResolvedValueOnce({
        versao: "v2",
        totalPaginas: 1,
        referencias: [],
        incompletos: false,
      });
    const view = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="a" />,
    );
    await waitFor(() => expect(leitura.indice).toHaveBeenCalledTimes(1));
    view.rerender(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="b" />);
    await screen.findByText("Versão v2");
    await act(async () => {
      concluir({ versao: "v1", totalPaginas: 1, referencias: [], incompletos: false });
    });
    expect(screen.queryByText("Versão v1")).not.toBeInTheDocument();
    expect(screen.getByText("Versão v2")).toBeVisible();
  });

  it("recusa transporte sem escopo válido", () => {
    const leitura = criarLeitura();
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="" />);
    expect(screen.getByText(/Visualizador de autos indisponível/)).toBeVisible();
    expect(leitura.indice).not.toHaveBeenCalled();
  });

  it("descarta índice e respostas pendentes ao trocar transporte no mesmo processo", async () => {
    const antiga = criarLeitura();
    let concluirPagina!: (pagina: Awaited<ReturnType<AutosLeitura["pagina"]>>) => void;
    const pendente = new Promise<Awaited<ReturnType<AutosLeitura["pagina"]>>>((resolve) => {
      concluirPagina = resolve;
    });
    antiga.pagina = vi.fn(() => pendente);
    const nova = criarLeitura();
    let concluirIndice!: (indice: Awaited<ReturnType<AutosLeitura["indice"]>>) => void;
    nova.indice = vi.fn(
      () =>
        new Promise<Awaited<ReturnType<AutosLeitura["indice"]>>>((resolve) => {
          concluirIndice = resolve;
        }),
    );
    const view = render(
      <AutosViewer processId="caso-sintetico" leitura={antiga} escopoLeitura="a" />,
    );
    await waitFor(() => expect(antiga.pagina).toHaveBeenCalledTimes(1));
    const signal = vi.mocked(antiga.pagina).mock.calls[0]![3];
    view.rerender(<AutosViewer processId="caso-sintetico" leitura={nova} escopoLeitura="b" />);
    expect(signal.aborted).toBe(true);
    expect(nova.pagina).not.toHaveBeenCalled();
    await act(async () => {
      concluirPagina({ versao: "v1", pagina: 1, texto: "Texto antigo", ocrConfianca: null });
    });
    expect(screen.queryByText("Texto antigo")).not.toBeInTheDocument();
    await act(async () => {
      concluirIndice({ versao: "v2", totalPaginas: 1, referencias: [], incompletos: false });
    });
    await screen.findByText("Versão v2");
    expect(nova.pagina).toHaveBeenCalledWith("caso-sintetico", "v2", 1, expect.any(AbortSignal));
  });

  it("mantém a indisponibilidade sem transporte autorizado", () => {
    render(<AutosViewer processId="caso-sintetico" />);
    expect(screen.getByText(/Visualizador de autos indisponível/)).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("carrega uma página por vez e destaca a referência correspondente", async () => {
    const leitura = criarLeitura();
    const { container } = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />,
    );
    await screen.findByText(/OCR de baixa confiança/);
    expect(leitura.pagina).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Autos incompletos/, { selector: "p:not(.sr-only)" })).toBeVisible();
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
    const { container } = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />,
    );
    await screen.findByRole("button", { name: /Página 2 · r2/ });
    const botao = screen.getByRole("button", { name: /Página 2 · r2/ });
    botao.focus();
    fireEvent.click(botao);
    await screen.findByText(/não corresponde ao texto/, { selector: "p:not(.sr-only)" });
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
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(mensagem));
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
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />);
    await screen.findByText("Nenhuma página disponível.", { selector: "p:not(.sr-only)" });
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
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/Não foi possível/));
    expect(screen.queryByText("Não exibir")).not.toBeInTheDocument();
  });

  it("mantém página e referências após falha e repete somente a página", async () => {
    const leitura = criarLeitura();
    const paginaOriginal = leitura.pagina;
    let falhou = false;
    leitura.pagina = vi.fn(
      async (id: string, versao: string, numero: number, signal: AbortSignal) => {
        if (numero === 2 && !falhou) {
          falhou = true;
          throw new ApiClientError("not_found", "Falha");
        }
        return paginaOriginal(id, versao, numero, signal);
      },
    );
    const { container } = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />,
    );
    const referencia = await screen.findByRole("button", { name: /Página 2 · r1/ });
    fireEvent.click(referencia);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/não foi encontrada/));
    expect(screen.getByRole("navigation", { name: "Navegação dos autos" })).toBeVisible();
    expect(screen.getByText("Página 2 de 10000")).toBeVisible();
    expect(referencia).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    await waitFor(() => expect(container.querySelector("mark")).toHaveTextContent("Texto"));
    expect(leitura.indice).toHaveBeenCalledTimes(1);
    expect(leitura.pagina).toHaveBeenLastCalledWith(
      "caso-sintetico",
      "v1",
      2,
      expect.any(AbortSignal),
    );
  });

  it("ignora resposta atrasada mesmo quando o transporte ignora o cancelamento", async () => {
    const leitura = criarLeitura();
    let concluirAntiga!: (pagina: Awaited<ReturnType<AutosLeitura["pagina"]>>) => void;
    const antiga = new Promise<Awaited<ReturnType<AutosLeitura["pagina"]>>>((resolve) => {
      concluirAntiga = resolve;
    });
    leitura.indice = vi.fn(async () => ({
      versao: "v1",
      totalPaginas: 3,
      incompletos: false,
      referencias: [
        { id: "r2", versao: "v1", pagina: 2, inicio: 0, fim: 5, trecho: "Texto" },
        { id: "r3", versao: "v1", pagina: 3, inicio: 0, fim: 5, trecho: "Texto" },
      ],
    }));
    leitura.pagina = vi.fn(async (_id: string, versao: string, pagina: number) =>
      pagina === 2 ? antiga : { versao, pagina, texto: "Texto da página", ocrConfianca: null },
    );
    const { container } = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />,
    );
    fireEvent.click(await screen.findByRole("button", { name: /Página 2 · r2/ }));
    await waitFor(() =>
      expect(leitura.pagina).toHaveBeenCalledWith(
        "caso-sintetico",
        "v1",
        2,
        expect.any(AbortSignal),
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: /Página 3 · r3/ }));
    await screen.findByLabelText("Texto da página 3");
    await act(async () => {
      concluirAntiga({ versao: "v1", pagina: 2, texto: "Texto antigo", ocrConfianca: null });
    });
    await waitFor(() => expect(container.querySelector("mark")).toHaveTextContent("Texto"));
    expect(screen.getByLabelText("Texto da página 3")).toBeVisible();
    expect(screen.queryByLabelText("Texto da página 2")).not.toBeInTheDocument();
  });

  it("explica referências indisponíveis e restaura foco após navegar", async () => {
    const leitura = criarLeitura();
    leitura.indice = async () => ({
      versao: "v1",
      totalPaginas: 3,
      incompletos: false,
      referencias: [
        { id: "antiga", versao: "v0", pagina: 2, inicio: 0, fim: 5, trecho: "Texto" },
        { id: "fora", versao: "v1", pagina: 0, inicio: 0, fim: 5, trecho: "Texto" },
        { id: "valida", versao: "v1", pagina: 2, inicio: 0, fim: 5, trecho: "Texto" },
      ],
    });
    const { container } = render(
      <AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />,
    );
    expect(await screen.findByText(/antiga — Referência de outra versão/)).toBeVisible();
    expect(screen.getByText(/fora — Página fora do intervalo/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Página 2 · valida/ }));
    await waitFor(() => expect(container.querySelector("mark")).toHaveFocus());
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    await waitFor(() =>
      expect(screen.getByText("Página atual: 3 de 3", { selector: "p" })).toHaveFocus(),
    );
  });

  it("isola uma referência com número inválido sem perder as páginas", async () => {
    const leitura = criarLeitura();
    leitura.indice = async () => ({
      versao: "v1",
      totalPaginas: 2,
      incompletos: false,
      referencias: [
        {
          id: "invalida",
          versao: "v1",
          pagina: null as unknown as number,
          inicio: 0,
          fim: 5,
          trecho: "Texto",
        },
      ],
    });
    render(<AutosViewer processId="caso-sintetico" leitura={leitura} escopoLeitura="teste" />);
    expect(await screen.findByText(/invalida — Página fora do intervalo/)).toBeVisible();
    expect(await screen.findByRole("region", { name: "Texto da página 1" })).toBeVisible();
  });
});
