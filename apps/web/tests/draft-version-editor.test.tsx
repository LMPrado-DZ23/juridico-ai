import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DraftVersionEditor } from "@/modules/legal-documents/components/DraftVersionEditor";

afterEach(cleanup);

describe("editor de versao de minuta", () => {
  it("exige confirmação para abandonar uma operação incerta", async () => {
    const abandon = vi.fn().mockReturnValue(true);
    render(
      <DraftVersionEditor
        version={1}
        content="Original"
        references={[]}
        canEdit
        onSave={vi.fn().mockRejectedValue(new Error("timeout"))}
        onAbandonPending={abandon}
      />,
    );
    const input = screen.getByLabelText("Texto da minuta") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "Alterado" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova versão" }));
    await screen.findByRole("button", { name: "Resolver operação pendente" });
    fireEvent.click(screen.getByRole("button", { name: "Resolver operação pendente" }));
    expect(abandon).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    fireEvent.click(screen.getByRole("button", { name: "Resolver operação pendente" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar abandono" }));
    expect(abandon).toHaveBeenCalledOnce();
    expect(input.readOnly).toBe(false);
    expect(input.value).toBe("Alterado");
  });
  it("preserva alteracoes quando o servico falha e permite nova tentativa", async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    render(
      <DraftVersionEditor
        version={2}
        content="Texto original"
        references={[]}
        canEdit
        onSave={save}
      />,
    );
    const input = screen.getByLabelText("Texto da minuta");
    fireEvent.change(input, { target: { value: "Texto revisado" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova versão" }));
    await screen.findByText(/Não foi possível confirmar/);
    expect((input as HTMLTextAreaElement).value).toBe("Texto revisado");
    expect((input as HTMLTextAreaElement).readOnly).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Repetir mesma operação" }));
    await screen.findByText(/Solicitação de nova versão confirmada/);
    expect(save).toHaveBeenLastCalledWith("Texto revisado", 2);
  });

  it("exibe fontes sem criar links externos e impede edicao sem permissao", () => {
    render(
      <DraftVersionEditor
        version={1}
        content="Texto"
        canEdit={false}
        onSave={vi.fn()}
        references={[
          {
            id: "1",
            label: "Fonte interna",
            source: "Autos",
            page: 2,
            state: "CONFIRMADA",
            pagina_url: "/autos/2",
          },
          {
            id: "2",
            label: "Fonte externa",
            source: "Autos",
            page: 3,
            state: "INDISPONÍVEL",
            pagina_url: "//externo.example",
          },
        ]}
      />,
    );
    expect(
      screen
        .getByRole("link", { name: /Fonte interna .* Autos .* p\u00e1gina 2/ })
        .getAttribute("href"),
    ).toBe("/autos/2");
    expect(screen.queryByRole("link", { name: "Fonte externa" })).toBeNull();
    expect((screen.getByLabelText("Texto da minuta") as HTMLTextAreaElement).readOnly).toBe(true);
    expect(screen.queryByRole("button", { name: "Salvar nova versão" })).toBeNull();
  });

  it("descarta somente alteracoes locais", async () => {
    const save = vi.fn();
    render(
      <DraftVersionEditor version={1} content="Original" references={[]} canEdit onSave={save} />,
    );
    const input = screen.getByLabelText("Texto da minuta");
    fireEvent.change(input, { target: { value: "Alterado" } });
    fireEvent.click(screen.getByRole("button", { name: "Descartar alterações locais" }));
    await waitFor(() => expect((input as HTMLTextAreaElement).value).toBe("Original"));
    expect(save).not.toHaveBeenCalled();
  });
});
