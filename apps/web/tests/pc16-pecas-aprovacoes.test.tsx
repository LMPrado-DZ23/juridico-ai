import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pc16Actions, Pc16Citations } from "@/modules/legal-documents/components/Pc16Actions";
import type { DraftApiItem } from "@/modules/legal-documents/contracts/draft";

afterEach(cleanup);
const draft: DraftApiItem = {
  id: "sintetica",
  title: "Peça de teste",
  content: "Texto",
  category: "Petição",
  version: 2,
  status: "em_revisao",
  hash_canonico: "hash-teste",
  citation_references: [
    { id: "c1", label: "Referência", source: "Fonte sintética", page: 3, state: "CONFIRMADA" },
  ],
};

describe("PC16", () => {
  it("filtra referências sem alterar os dados", () => {
    render(<Pc16Citations draft={draft} />);
    fireEvent.change(screen.getByLabelText("Buscar nas citações"), {
      target: { value: "ausente" },
    });
    expect(screen.getByText("Nenhuma citação corresponde à busca.")).toBeTruthy();
  });
  it("bloqueia aprovação sem fonte válida ou acesso", () => {
    const props = {
      identity: "usuario-empresa",
      canApprove: true,
      canExport: true,
      online: true,
      inventoryComplete: true,
      onApprove: vi.fn(),
      onExport: vi.fn(),
    };
    const { rerender } = render(
      <Pc16Actions
        {...props}
        draft={{
          ...draft,
          citation_references: [
            { id: "c1", label: "Referência", source: "Fonte sintética", page: 3, state: "FORÇADA" },
          ],
        }}
      />,
    );
    expect(screen.queryByRole("button", { name: "Solicitar aprovação" })).toBeNull();
    rerender(<Pc16Actions {...props} canApprove={false} draft={draft} />);
    expect(screen.queryByRole("button", { name: "Solicitar aprovação" })).toBeNull();
  });
  it("exige confirmação e repete a chave após resposta incerta", async () => {
    const approve = vi
      .fn()
      .mockRejectedValueOnce(new Error("falha"))
      .mockResolvedValueOnce(undefined);
    render(
      <Pc16Actions
        identity="usuario-empresa"
        draft={draft}
        online
        inventoryComplete
        canApprove
        canExport={false}
        onApprove={approve}
        onExport={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Instrução da decisão"), {
      target: { value: "Revisão concluída" },
    });
    const button = screen.getByRole("button", { name: "Solicitar aprovação" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(button);
    fireEvent.click(await screen.findByRole("button", { name: "Repetir mesma operação" }));
    await screen.findByText("Decisão confirmada pelo serviço.");
    expect(approve.mock.calls[0]).toEqual(approve.mock.calls[1]);
  });
  it("só oferece exportação de versão aprovada e liberada", () => {
    const props = {
      identity: "usuario-empresa",
      canApprove: false,
      canExport: true,
      online: true,
      inventoryComplete: true,
      onApprove: vi.fn(),
      onExport: vi.fn(),
    };
    const { rerender } = render(<Pc16Actions {...props} draft={draft} />);
    expect(screen.queryByRole("button", { name: "Solicitar exportação" })).toBeNull();
    rerender(<Pc16Actions {...props} draft={{ ...draft, status: "aprovado", exportable: true }} />);
    expect(screen.getByRole("button", { name: "Solicitar exportação" })).toBeTruthy();
    rerender(
      <Pc16Actions
        {...props}
        online={false}
        draft={{ ...draft, status: "aprovado", exportable: true }}
      />,
    );
    expect(screen.queryByRole("button", { name: "Solicitar exportação" })).toBeNull();
  });
});

describe("PC16 confirmação vinculada", () => {
  it("revoga confirmação ao mudar versão, fontes ou identidade", () => {
    const props = {
      identity: "a",
      draft,
      online: true,
      inventoryComplete: true,
      canApprove: true,
      canExport: false,
      onApprove: vi.fn(),
      onExport: vi.fn(),
    };
    const { rerender } = render(<Pc16Actions {...props} />);
    fireEvent.click(screen.getByRole("checkbox"));
    rerender(<Pc16Actions {...props} draft={{ ...draft, version: 3 }} />);
    expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole("checkbox"));
    rerender(
      <Pc16Actions
        {...props}
        draft={{
          ...draft,
          citation_references: [{ ...draft.citation_references![0]!, source: "Outra fonte" }],
        }}
      />,
    );
    expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole("checkbox"));
    rerender(<Pc16Actions {...props} identity="b" />);
    expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
  });

  it("preserva chave incerta após remontagem e impede repetição com condições alteradas", async () => {
    const approve = vi
      .fn()
      .mockRejectedValueOnce(new Error("incerto"))
      .mockResolvedValueOnce(undefined);
    const props = {
      identity: "reconciliacao",
      draft,
      online: true,
      inventoryComplete: true,
      canApprove: true,
      canExport: false,
      onApprove: approve,
      onExport: vi.fn(),
    };
    const { unmount } = render(<Pc16Actions {...props} />);
    fireEvent.change(screen.getByLabelText("Instrução da decisão"), {
      target: { value: "Revisado" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Solicitar aprovação" }));
    await screen.findByText("Resultado não confirmado. A operação e sua chave foram preservadas.");
    unmount();
    const { rerender } = render(<Pc16Actions {...props} draft={{ ...draft, version: 3 }} />);
    expect(
      (screen.getByRole("button", { name: "Repetir mesma operação" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    rerender(<Pc16Actions {...props} canApprove={false} />);
    expect(
      (screen.getByRole("button", { name: "Repetir mesma operação" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    rerender(
      <Pc16Actions
        {...props}
        draft={{
          ...draft,
          citation_references: [{ ...draft.citation_references![0]!, state: "REVOGADA" }],
        }}
      />,
    );
    expect(
      (screen.getByRole("button", { name: "Repetir mesma operação" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    rerender(<Pc16Actions {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Repetir mesma operação" }));
    await screen.findByText("Decisão confirmada pelo serviço.");
    expect(approve.mock.calls[0]).toEqual(approve.mock.calls[1]);
  });

  it("mostra contadores distintos quando recebidos", () => {
    render(
      <Pc16Actions
        identity="contadores"
        draft={draft}
        online
        canApprove
        canExport
        inventoryCounts={{
          arquivos_total: 3,
          arquivos_contabilizados: 2,
          paginas_total: 12,
          paginas_contabilizadas: 9,
        }}
        onApprove={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    expect(screen.getByText("2 de 3")).toBeTruthy();
    expect(screen.getByText("9 de 12")).toBeTruthy();
  });
});
