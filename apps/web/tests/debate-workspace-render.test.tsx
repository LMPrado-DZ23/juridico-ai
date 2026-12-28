import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DebateWorkspace } from "@/modules/legal-process/components/DebateWorkspace";
import type { DebateWorkspaceSnapshot } from "@/modules/legal-process/contracts/debate-workspace";

afterEach(cleanup);

const snapshot = (): DebateWorkspaceSnapshot => ({
  processId: "processo-sintetico",
  acknowledgedOperationKeys: [],
  revision: "rev-1",
  inventoryComplete: true,
  canStart: true,
  canIntervene: false,
  maxRounds: 3,
  maxTokens: 1000,
  maxCentavos: 500,
  providers: ["a", "b", "c"].map((id) => ({
    id,
    nome: id,
    oficial: true,
    modelos: [
      { id: `modelo-${id}`, nome: `Modelo ${id}`, autorizado: true },
      { id: "restrito", nome: "Restrito", autorizado: false },
    ],
  })),
  session: null,
});

describe("DebateWorkspace", () => {
  it("apresenta metadados de referência e navega apenas por caminhos internos válidos", () => {
    const execute = vi.fn();
    const data = snapshot();
    data.session = {
      id: "sessao",
      status: "ativo",
      mensagens: [
        {
          id: "msg",
          rodada: 1,
          papel: "defesa",
          referencias: [
            {
              id: "1",
              descricao: "Prova interna",
              fonte: "Autos",
              pagina: 4,
              versao: "v2",
              estadoValidador: "CONFIRMADA",
              pagina_url: "/autos/4#trecho",
            },
            { id: "2", descricao: "Sem metadados" },
            {
              id: "3",
              descricao: "Caminho externo",
              pagina_url: "https://example.invalid/arquivo",
            },
            { id: "4", descricao: "Caminho inválido", pagina_url: "//example.invalid/arquivo" },
          ],
        },
      ],
    };
    render(<DebateWorkspace connection={{ snapshot: data, execute }} />);
    expect(screen.getByRole("link", { name: "Prova interna" })).toHaveAttribute(
      "href",
      "/autos/4#trecho",
    );
    expect(screen.getByText("Página · 4")).toBeInTheDocument();
    expect(screen.getByText("Versão · v2")).toBeInTheDocument();
    expect(screen.getByText("Estado do validador · CONFIRMADA")).toBeInTheDocument();
    expect(screen.getAllByText("Estado do validador · Não informado").length).toBe(3);
    expect(screen.getAllByText("Página · Não informada")).toHaveLength(3);
    expect(screen.queryByRole("link", { name: "Caminho externo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Caminho inválido" })).not.toBeInTheDocument();
    expect(execute).not.toHaveBeenCalled();
  });

  it("permite revisar o estado atualizado após uma resposta incerta", async () => {
    const execute = vi.fn().mockRejectedValueOnce(new Error("timeout sintético"));
    const data = snapshot();
    data.session = { id: "sessao", status: "ativo", controles: { pausar: true } };
    const { rerender } = render(<DebateWorkspace connection={{ snapshot: data, execute }} />);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    await screen.findByText("Falha ao enviar comando");
    rerender(
      <DebateWorkspace connection={{ snapshot: { ...data, revision: "rev-2" }, execute }} />,
    );
    expect(
      screen.queryByRole("button", { name: "Revisar resultado confirmado" }),
    ).not.toBeInTheDocument();
    rerender(
      <DebateWorkspace
        connection={{
          snapshot: {
            ...data,
            revision: "rev-2",
            acknowledgedOperationKeys: [execute.mock.calls[0]![1]!],
          },
          execute,
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Revisar resultado confirmado" }));
    expect(screen.queryByText("Falha ao enviar comando")).not.toBeInTheDocument();
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it.each([{ inventoryComplete: false }, { canStart: false }])(
    "bloqueia abertura sem requisitos",
    (override) => {
      const execute = vi.fn();
      render(
        <DebateWorkspace connection={{ snapshot: { ...snapshot(), ...override }, execute }} />,
      );
      expect(screen.getByText("Abertura bloqueada")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Iniciar debate" })).not.toBeInTheDocument();
      expect(execute).not.toHaveBeenCalled();
    },
  );

  it("valida seleção e repete o mesmo comando e chave após falha", async () => {
    const execute = vi
      .fn()
      .mockRejectedValueOnce(new Error("falha sintética"))
      .mockResolvedValueOnce(undefined);
    render(<DebateWorkspace connection={{ snapshot: snapshot(), execute }} />);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar debate" }));
    expect(execute).not.toHaveBeenCalled();
    expect(screen.getByText("Verifique a configuração")).toBeInTheDocument();
    for (const [role, id] of [
      ["Defesa", "a"],
      ["Crítico", "b"],
      ["Avaliador", "c"],
      ["Auditor", "b"],
    ]) {
      fireEvent.change(screen.getByLabelText(`${role} — provedor`), { target: { value: id } });
      fireEvent.change(screen.getByLabelText(`${role} — modelo`), {
        target: { value: `modelo-${id}` },
      });
    }
    expect(screen.queryByText("Restrito")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Iniciar debate" }));
    await screen.findByText("Falha ao enviar comando");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    await waitFor(() => expect(execute).toHaveBeenCalledTimes(2));
    expect(execute.mock.calls[1]).toEqual(execute.mock.calls[0]);
    expect(execute.mock.calls[0]?.[0]?.type).toBe("start");
  });

  it("limpa a instrução somente após confirmar a intervenção", async () => {
    const execute = vi.fn().mockResolvedValue(undefined);
    const data = { ...snapshot(), canIntervene: true, session: { id: "sessao", status: "ativo" } };
    const { rerender } = render(<DebateWorkspace connection={{ snapshot: data, execute }} />);
    const input = screen.getByLabelText("Instrução de intervenção");
    fireEvent.change(input, { target: { value: "Revisar a fonte" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar intervenção" }));
    await screen.findByText("Aguardando confirmação do comando pelo servidor.");
    expect(input).toHaveValue("Revisar a fonte");
    rerender(
      <DebateWorkspace
        connection={{
          snapshot: {
            ...data,
            acknowledgedOperationKeys: [execute.mock.calls[0]![1]!],
          },
          execute,
        }}
      />,
    );
    await waitFor(() => expect(input).toHaveValue(""));
    expect(screen.getByRole("button", { name: "Enviar intervenção" })).toBeDisabled();
  });

  it("preserva a instrução e a chave quando a intervenção falha", async () => {
    const execute = vi
      .fn()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(undefined);
    const data = { ...snapshot(), canIntervene: true, session: { id: "sessao", status: "ativo" } };
    const { rerender } = render(<DebateWorkspace connection={{ snapshot: data, execute }} />);
    const input = screen.getByLabelText("Instrução de intervenção");
    fireEvent.change(input, { target: { value: "Revisar a fonte" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar intervenção" }));
    await screen.findByText("Falha ao enviar comando");
    expect(input).toHaveValue("Revisar a fonte");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    await screen.findByText("Aguardando confirmação do comando pelo servidor.");
    expect(execute.mock.calls[1]).toEqual(execute.mock.calls[0]);
    rerender(
      <DebateWorkspace
        connection={{
          snapshot: { ...data, acknowledgedOperationKeys: [execute.mock.calls[0]![1]!] },
          execute,
        }}
      />,
    );
    await waitFor(() => expect(input).toHaveValue(""));
  });

  it("preserva a instrução até o reconhecimento tardio da mesma operação", async () => {
    const execute = vi.fn().mockRejectedValueOnce(new Error("timeout"));
    const data = { ...snapshot(), canIntervene: true, session: { id: "sessao", status: "ativo" } };
    const { rerender } = render(<DebateWorkspace connection={{ snapshot: data, execute }} />);
    const input = screen.getByLabelText("Instrução de intervenção");
    fireEvent.change(input, { target: { value: "Revisar a fonte" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar intervenção" }));
    await screen.findByText("Falha ao enviar comando");
    rerender(
      <DebateWorkspace
        connection={{ snapshot: { ...data, acknowledgedOperationKeys: ["outra-chave"] }, execute }}
      />,
    );
    expect(input).toHaveValue("Revisar a fonte");
    rerender(
      <DebateWorkspace
        connection={{
          snapshot: { ...data, acknowledgedOperationKeys: [execute.mock.calls[0]![1]!] },
          execute,
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Revisar resultado confirmado" }));
    expect(input).toHaveValue("");
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("exibe sessão e respeita controles do servidor", async () => {
    const execute = vi.fn().mockResolvedValue(undefined);
    const data = snapshot();
    data.session = {
      id: "sessao",
      status: "pausado",
      custoReais: 2,
      intervencoes: [{ id: "int", instrucao: "Intervenção sintética" }],
      controles: { retomar: true },
      mensagens: [
        {
          id: "msg",
          rodada: 1,
          papel: "defesa",
          resultado: "Resultado sintético",
          referencias: [{ id: "ref", descricao: "Fonte sintética" }],
        },
      ],
    };
    const { rerender } = render(<DebateWorkspace connection={{ snapshot: data, execute }} />);
    expect(screen.getByText("Resultado sintético")).toBeInTheDocument();
    expect(screen.getByText("Fonte sintética")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pausar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Enviar intervenção" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retomar" }));
    await waitFor(() =>
      expect(execute).toHaveBeenCalledWith(
        { type: "resume", sessionId: "sessao" },
        expect.any(String),
      ),
    );
    await screen.findByText("Aguardando confirmação do comando pelo servidor.");
    expect(screen.getByRole("button", { name: "Retomar" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Retomar" }));
    expect(execute).toHaveBeenCalledTimes(1);
    rerender(
      <DebateWorkspace connection={{ snapshot: { ...data, revision: "rev-2" }, execute }} />,
    );
    expect(screen.getByRole("button", { name: "Retomar" })).toBeDisabled();
    rerender(
      <DebateWorkspace
        connection={{
          snapshot: {
            ...data,
            revision: "rev-3",
            acknowledgedOperationKeys: [execute.mock.calls[0]![1]!],
          },
          execute,
        }}
      />,
    );
    expect(screen.getByRole("button", { name: "Retomar" })).toBeEnabled();
    rerender(
      <DebateWorkspace connection={{ snapshot: { ...data, revision: "rev-4" }, execute }} />,
    );
    expect(screen.getByRole("button", { name: "Retomar" })).toBeEnabled();
  });
});
