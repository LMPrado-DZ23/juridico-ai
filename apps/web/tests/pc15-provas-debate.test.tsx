import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EvidenceViews,
  type MatrixSnapshot,
} from "@/modules/legal-process/components/EvidenceViews";
import { DebateRoomTab } from "@/modules/legal-process/components/DebateRoomTab";

import { EvidenceMatrixTab } from "@/modules/legal-process/components/EvidenceMatrixTab";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiClientError } from "@/services/api-client";

const conexao = vi.hoisted(() => ({ online: true }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => conexao.online }));
afterEach(() => {
  cleanup();
  conexao.online = true;
  vi.clearAllMocks();
});

const snapshot: MatrixSnapshot = {
  processId: "caso-sintetico",
  matrix: {
    alegacoes: [{ id: "a", texto: "Alegação sintética" }],
    provas: [{ id: "p", titulo: "Documento sintético" }],
    celulas: [
      {
        alegacao_id: "a",
        prova_id: "p",
        estado: "contraditorio",
        justificativa: "Divergência sintética",
        fonte: "Peça sintética",
        pagina: 2,
        versao: "1",
      },
    ],
  },
};

describe("PC15 provas e debate", () => {
  it("preserva a mensagem traduzida de erro do validador", async () => {
    const validate = vi.fn().mockRejectedValue(new ApiClientError("forbidden", "detalhe interno"));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{
            processId: "caso-sintetico",
            scopeKey: "sessao",
            load: async () => snapshot.matrix,
            validate,
          }}
        />
      </QueryClientProvider>,
    );
    fireEvent.change(await screen.findByLabelText("Fonte da citação"), {
      target: { value: "Fonte" },
    });
    fireEvent.change(screen.getByLabelText("Trecho citado"), { target: { value: "Trecho" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar ao validador" }));
    expect(
      await screen.findByText("Você não tem permissão para consultar estes dados."),
    ).toBeInTheDocument();
    expect(screen.getByText("Validador indisponível")).toBeInTheDocument();
    expect(screen.queryByText("detalhe interno")).not.toBeInTheDocument();
    client.clear();
  });

  it("preserva a mensagem traduzida de erro da pesquisa", async () => {
    const search = vi.fn().mockRejectedValue(new ApiClientError("offline", "detalhe interno"));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{
            processId: "caso-sintetico",
            scopeKey: "sessao",
            load: async () => snapshot.matrix,
            search,
          }}
        />
      </QueryClientProvider>,
    );
    expect(await screen.findByLabelText("Termo de busca")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));
    expect(
      await screen.findByText("Sem conexão com o serviço. Tente novamente quando estiver online."),
    ).toBeInTheDocument();
    expect(screen.getByText("Pesquisa indisponível")).toBeInTheDocument();
    expect(screen.queryByText("detalhe interno")).not.toBeInTheDocument();
    client.clear();
  });
  it("invalida a validação ao editar e ignora respostas tardias", async () => {
    let complete!: (value: unknown) => void;
    const validate = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            complete = resolve;
          }),
      )
      .mockResolvedValue({ estado: "CONFIRMADA", motivo: "Resultado da fonte B" });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{
            processId: "caso-sintetico",
            scopeKey: "sessao",
            load: async () => snapshot.matrix,
            validate,
          }}
        />
      </QueryClientProvider>,
    );
    const fonte = await screen.findByLabelText("Fonte da citação");
    expect(screen.getByLabelText("Página")).toBeInTheDocument();
    expect(screen.getByLabelText("Versão")).toBeInTheDocument();
    expect(screen.getByLabelText("Data de referência")).toBeInTheDocument();
    expect(screen.getByLabelText("Natureza do direito")).toBeInTheDocument();
    const trecho = screen.getByLabelText("Trecho citado");
    fireEvent.change(fonte, { target: { value: "Fonte A" } });
    fireEvent.change(trecho, { target: { value: "Trecho A" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar ao validador" }));
    fireEvent.change(fonte, { target: { value: "Fonte B" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar ao validador" }));
    await screen.findByText("Motivo: Resultado da fonte B");
    await act(async () => complete({ estado: "INEXISTENTE", motivo: "Resultado antigo" }));
    expect(screen.queryByText("Motivo: Resultado antigo")).not.toBeInTheDocument();
    expect(screen.getByText("Motivo: Resultado da fonte B")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Versão"), { target: { value: "2" } });
    expect(screen.queryByText("Motivo: Resultado da fonte B")).not.toBeInTheDocument();
    client.clear();
  });
  it("oculta dados carregados offline e abre diretamente os ângulos", async () => {
    const load = vi.fn().mockResolvedValue({
      ...snapshot.matrix,
      autos_incompletos: "Aviso sintético dos autos",
      escopo_busca: "Escopo sintético da busca",
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const tela = () => (
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{ processId: "caso-sintetico", scopeKey: "sessao-teste", load }}
        />
      </QueryClientProvider>
    );
    const { rerender } = render(tela());
    await screen.findByText("Alegação sintética");
    const explore = screen.getByRole("button", { name: "Explorar relações por estado" });
    explore.focus();
    fireEvent.click(explore);
    expect(screen.getByRole("heading", { name: "Relações por estado" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Relações por estado" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    conexao.online = false;
    rerender(tela());
    expect(screen.getByText("Matriz indisponível offline")).toBeInTheDocument();
    expect(screen.queryByText("Alegação sintética")).not.toBeInTheDocument();
    expect(screen.queryByText("Documento sintético")).not.toBeInTheDocument();
    expect(screen.queryByText("Divergência sintética")).not.toBeInTheDocument();
    expect(screen.queryByText("Aviso sintético dos autos")).not.toBeInTheDocument();
    expect(screen.queryByText(/Escopo sintético da busca/)).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Relações por estado" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Matriz indisponível offline");
    expect(screen.getByText("Evidência / fundamentação")).toBeInTheDocument();
    expect(
      screen.getByText("Matriz indisponível offline").parentElement?.parentElement,
    ).toHaveFocus();
    client.clear();
  });
  it("não expõe mensagens brutas quando o transporte falha", async () => {
    const load = vi.fn().mockRejectedValue(new Error("detalhe interno sintético"));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{ processId: "caso-sintetico", scopeKey: "sessao-teste", load }}
        />
      </QueryClientProvider>,
    );
    await screen.findByText("Não foi possível concluir a consulta. Tente novamente mais tarde.");
    expect(screen.queryByText("detalhe interno sintético")).not.toBeInTheDocument();
    client.clear();
  });
  it("traduz erros de autorização e respostas inválidas sem detalhes internos", async () => {
    const load = vi.fn().mockRejectedValue(new ApiClientError("forbidden", "detalhe interno"));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { rerender } = render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{ processId: "caso-sintetico", scopeKey: "sessao-a", load }}
        />
      </QueryClientProvider>,
    );
    await screen.findByText("Você não tem permissão para consultar estes dados.");
    expect(screen.queryByText("detalhe interno")).not.toBeInTheDocument();
    load.mockResolvedValue({ alegacoes: [] });
    rerender(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{ processId: "caso-sintetico", scopeKey: "sessao-b", load }}
        />
      </QueryClientProvider>,
    );
    await screen.findByText(
      "O serviço retornou uma resposta inválida. Tente novamente mais tarde.",
    );
    client.clear();
  });
  it("não consulta sem conexão homologada ou para outro caso", () => {
    const load = vi.fn();
    const { rerender } = render(<EvidenceMatrixTab processId="caso-sintetico" />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhuma consulta foi iniciada");
    rerender(
      <EvidenceMatrixTab
        processId="caso-sintetico"
        connection={{ processId: "outro", scopeKey: "sessao", load }}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Escopo divergente");
    expect(load).not.toHaveBeenCalled();
  });
  it("exibe capacidades ausentes sem oferecer operações fictícias", async () => {
    const load = vi.fn().mockResolvedValue(snapshot.matrix);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab
          processId="caso-sintetico"
          connection={{ processId: "caso-sintetico", scopeKey: "sessao-teste", load }}
        />
      </QueryClientProvider>,
    );
    await screen.findByText("Alegação sintética");
    expect(load).toHaveBeenCalledWith("caso-sintetico");
    expect(screen.getByText(/Validação de citações indisponível/)).toBeInTheDocument();
    expect(screen.getByText(/Pesquisa indisponível. Nenhuma busca/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Enviar ao validador" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Buscar" })).not.toBeInTheDocument();
    client.clear();
  });
  it("mostra origem e estado, filtra e rotula os ângulos", () => {
    render(<EvidenceViews processId="caso-sintetico" snapshot={snapshot} />);
    expect(screen.getByText("Divergência sintética")).toBeInTheDocument();
    expect(screen.getByText(/Peça sintética · Página 2/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Estado da relação"), { target: { value: "ausente" } });
    expect(screen.getByText("Nenhuma relação encontrada para este filtro.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Relações por estado" }));
    const control = screen.getByRole("button", { name: "Contraditório — relações" });
    const panel = document.getElementById(control.getAttribute("aria-controls")!);
    expect(panel).toHaveAttribute("hidden");
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-expanded", "true");
    expect(panel).not.toHaveAttribute("hidden");
    expect(screen.getByText(/Alegação sintética · Peça sintética/)).toBeInTheDocument();
  });

  it("recusa dados de outro caso e respostas inválidas", () => {
    const { rerender } = render(<EvidenceViews processId="outro" snapshot={snapshot} />);
    expect(screen.queryByText("Alegação sintética")).not.toBeInTheDocument();
    rerender(
      <EvidenceViews
        processId="caso-sintetico"
        snapshot={{
          ...snapshot,
          matrix: {
            ...snapshot.matrix,
            celulas: [{ alegacao_id: "a", prova_id: "p", estado: "inválido" }],
          } as unknown as MatrixSnapshot["matrix"],
        }}
      />,
    );
    expect(screen.getByText(/Indisponível até a homologação/)).toBeInTheDocument();
  });

  it("identifica a simulação e não executa comandos sem contrato", () => {
    render(<DebateRoomTab processId="caso-sintetico" />);
    const simulation = screen.getByRole("button", { name: "Simulação do processo — indisponível" });
    simulation.focus();
    fireEvent.click(simulation);
    expect(simulation).toHaveFocus();
    expect(simulation).toHaveAttribute("aria-pressed", "true");
    expect(document.getElementById(simulation.getAttribute("aria-controls")!)).not.toHaveAttribute(
      "hidden",
    );
    expect(screen.getByText("Funcionalidade planejada para revisão humana.")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Modo da sala" })).toBeInTheDocument();
    expect(screen.getByText("Simulação indisponível")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Debate" }));
    expect(screen.getByText("Debate planejado, ainda não homologado")).toBeInTheDocument();
  });

  it("preserva filtro e expansão ao alternar as visões", () => {
    render(<EvidenceViews processId="caso-sintetico" snapshot={snapshot} />);
    fireEvent.change(screen.getByLabelText("Estado da relação"), {
      target: { value: "contraditorio" },
    });
    const relations = screen.getByRole("button", { name: "Relações por estado" });
    relations.focus();
    fireEvent.click(relations);
    expect(relations).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Contraditório — relações" }));
    fireEvent.click(screen.getByRole("button", { name: "Matriz" }));
    expect(screen.getByLabelText("Estado da relação")).toHaveValue("contraditorio");
    fireEvent.click(relations);
    expect(screen.getByRole("button", { name: "Contraditório — relações" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("distingue matriz sem relações de filtro vazio e ignora referências órfãs nas duas visões", () => {
    const { rerender } = render(
      <EvidenceViews
        processId="caso-sintetico"
        snapshot={{
          ...snapshot,
          matrix: { ...snapshot.matrix, celulas: [] },
        }}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Nenhuma relação válida registrada");
    rerender(
      <EvidenceViews
        processId="caso-sintetico"
        snapshot={{
          ...snapshot,
          matrix: {
            ...snapshot.matrix,
            celulas: [
              ...snapshot.matrix.celulas,
              { ...snapshot.matrix.celulas[0]!, alegacao_id: "órfã" },
              { ...snapshot.matrix.celulas[0]!, prova_id: "órfã" },
            ],
          },
        }}
      />,
    );
    expect(screen.getByRole("group", { name: "Visão da matriz" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Relações por estado" }));
    fireEvent.click(screen.getByRole("button", { name: "Contraditório — relações" }));
    expect(screen.getAllByText(/Alegação sintética · Peça sintética/)).toHaveLength(1);
    expect(screen.queryByText(/Alegação não localizada/)).not.toBeInTheDocument();
  });
});
