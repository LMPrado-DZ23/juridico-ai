import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DebateRoomTab } from "../src/modules/legal-process/components/DebateRoomTab";
import { AutosViewer } from "../src/modules/legal-process/components/AutosViewer";
import { LoadingState } from "../src/components/feedback/LoadingState";
import { EmptyState } from "../src/components/feedback/EmptyState";
import { TERMOS_PROIBIDOS, termosProibidosNoTexto } from "./pc12-termos-proibidos";

import { textoDaInterface } from "./pc12-conteudo-visivel";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("PC-12 — estados em português claro", () => {
  it.each(TERMOS_PROIBIDOS)("detecta o termo reservado %s no texto", (termo) => {
    expect(termosProibidosNoTexto(`Aviso: ${termo}.`)).toContain(termo);
  });

  it("não confunde identificadores internos com texto da interface", () => {
    const { container } = render(
      <div data-testid="backend">
        <span hidden>mock</span>Sem conexão
      </div>,
    );
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("verifica os estados de carregamento, ausência e visualização indisponível", () => {
    const { container, rerender } = render(<LoadingState />);
    expect(screen.getByText("Carregando...")).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
    rerender(
      <EmptyState
        title="Nenhum arquivo encontrado"
        description="Os arquivos deste caso aparecerão aqui."
      />,
    );
    expect(screen.getByText("Nenhum arquivo encontrado")).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
    rerender(<AutosViewer processId="caso-sintetico" />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nenhuma página ou referência foi carregada",
    );
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });

  it("verifica os avisos reais da sala de debate com e sem conexão", async () => {
    const rede = vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    const { container } = render(<DebateRoomTab processId="caso-sintetico" />);
    await waitFor(() => expect(screen.getByText("Debate indisponível sem conexão")).toBeVisible());
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
    rede.mockReturnValue(true);
    fireEvent(window, new Event("online"));
    await waitFor(() =>
      expect(screen.queryByText("Debate indisponível sem conexão")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Debate planejado, ainda não homologado")).toBeVisible();
    expect(termosProibidosNoTexto(textoDaInterface(container))).toEqual([]);
  });
});
