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
      canApprove: true,
      canExport: true,
      online: true,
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
        draft={draft}
        online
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
      canApprove: false,
      canExport: true,
      online: true,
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
