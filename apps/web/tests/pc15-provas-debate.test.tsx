import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EvidenceViews,
  type MatrixSnapshot,
} from "@/modules/legal-process/components/EvidenceViews";
import { DebateRoomTab } from "@/modules/legal-process/components/DebateRoomTab";

import { EvidenceMatrixTab } from "@/modules/legal-process/components/EvidenceMatrixTab";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { apiRequest } from "@/services/api-client";

const conexao = vi.hoisted(() => ({ online: true }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => conexao.online }));
vi.mock("@/services/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api-client")>()),
  apiRequest: vi.fn(),
}));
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
  it("oculta dados carregados offline e abre diretamente os ângulos", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      ...snapshot.matrix,
      autos_incompletos: "Aviso sintético dos autos",
      escopo_busca: "Escopo sintético da busca",
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const tela = () => (
      <QueryClientProvider client={client}>
        <EvidenceMatrixTab processId="caso-sintetico" />
      </QueryClientProvider>
    );
    const { rerender } = render(tela());
    await screen.findByText("Alegação sintética");
    fireEvent.click(screen.getByRole("button", { name: "Explorar ângulos simulados" }));
    expect(screen.getByRole("heading", { name: "Ângulos simulados" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ângulos simulados" })).toHaveAttribute(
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
    expect(screen.queryByRole("heading", { name: "Ângulos simulados" })).not.toBeInTheDocument();
    client.clear();
  });
  it("mostra origem e estado, filtra e rotula os ângulos", () => {
    render(<EvidenceViews processId="caso-sintetico" snapshot={snapshot} />);
    expect(screen.getByText("Divergência sintética")).toBeInTheDocument();
    expect(screen.getByText(/Peça sintética · Página 2/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Estado da relação"), { target: { value: "ausente" } });
    expect(screen.getByText("Nenhuma relação encontrada para este filtro.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ângulos simulados" }));
    fireEvent.click(screen.getByRole("button", { name: "Contraditório — visão simulada" }));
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
    fireEvent.click(screen.getByRole("button", { name: "Simulação do processo" }));
    expect(screen.getByText("Visão simulada para revisão humana.")).toBeInTheDocument();
    expect(screen.getByText("Simulação indisponível")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Debate" }));
    expect(screen.getByText("Debate planejado, ainda não homologado")).toBeInTheDocument();
  });
});
