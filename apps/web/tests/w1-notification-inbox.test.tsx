import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotificationInbox, type InboxPort } from "@/modules/notifications/NotificationInbox";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("caixa de notificações", () => {
  it("remove avisos da tela offline e consulta novamente ao reconectar", async () => {
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const list = vi.fn().mockResolvedValue({
      items: [
        {
          id: "a",
          title: "Aviso reservado",
          description: "Exemplo",
          createdAt: "2026-12-25T12:00:00Z",
          read: false,
        },
      ],
    });
    render(<NotificationInbox port={{ list, markRead: vi.fn() }} />);
    await screen.findByText("Aviso reservado");
    online.mockReturnValue(false);
    fireEvent(window, new Event("offline"));
    await screen.findByText(/Sem conexão/);
    expect(screen.queryByText("Aviso reservado")).toBeNull();
    online.mockReturnValue(true);
    fireEvent(window, new Event("online"));
    await screen.findByText("Aviso reservado");
    expect(list).toHaveBeenCalledTimes(2);
  });
  it("não duplica a marcação enquanto a confirmação está pendente", async () => {
    let confirm = () => {};
    const markRead = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          confirm = resolve;
        }),
    );
    const port: InboxPort = {
      list: vi.fn().mockResolvedValue({
        items: [
          {
            id: "a",
            title: "Aviso A",
            description: "Exemplo",
            createdAt: "2026-12-25T12:00:00Z",
            read: false,
          },
        ],
      }),
      markRead,
    };
    render(<NotificationInbox port={port} />);
    await screen.findByText("Aviso A");
    const button = screen.getByRole("button", { name: "Marcar como lido" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(markRead).toHaveBeenCalledOnce();
    expect((button as HTMLButtonElement).disabled).toBe(true);
    confirm();
    await screen.findByText("Aviso marcado como lido.");
  });
  it("repete a página que falhou sem perder os avisos anteriores", async () => {
    const aviso = (id: string) => ({
      id,
      title: `Aviso ${id}`,
      description: "Exemplo sintético",
      createdAt: "2026-12-25T12:00:00Z",
      read: false,
    });
    const list = vi
      .fn()
      .mockResolvedValueOnce({ items: [aviso("A")], next: "pagina-2" })
      .mockRejectedValueOnce(new Error("falha sintética"))
      .mockResolvedValueOnce({ items: [aviso("B")] });
    render(<NotificationInbox port={{ list, markRead: vi.fn() }} />);
    await screen.findByText("Aviso A");
    fireEvent.click(screen.getByRole("button", { name: "Carregar mais" }));
    await screen.findByRole("button", { name: "Tentar novamente" });
    expect(screen.getByText("Aviso A")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    await screen.findByText("Aviso B");
    expect(list.mock.calls.map(([cursor]) => cursor)).toEqual([undefined, "pagina-2", "pagina-2"]);
    expect(screen.getByText("Aviso A")).toBeTruthy();
  });

  it("repete a consulta inicial sem cursor após falha", async () => {
    const list = vi
      .fn()
      .mockRejectedValueOnce(new Error("falha"))
      .mockResolvedValueOnce({ items: [] });
    render(<NotificationInbox port={{ list, markRead: vi.fn() }} />);
    fireEvent.click(await screen.findByRole("button", { name: "Tentar novamente" }));
    await screen.findByText("Nenhum aviso disponível.");
    expect(list.mock.calls.map(([cursor]) => cursor)).toEqual([undefined, undefined]);
  });
  it("informa indisponibilidade sem conexão autenticada", () => {
    render(<NotificationInbox />);
    expect(screen.getByText(/aguarda a conexão segura com o servidor/)).toBeTruthy();
  });
  it("carrega e marca somente após confirmação do servidor", async () => {
    const port: InboxPort = {
      list: vi.fn().mockResolvedValue({
        items: [
          {
            id: "teste",
            title: "Aviso sintético",
            description: "Exemplo",
            createdAt: new Date().toISOString(),
            read: false,
          },
        ],
      }),
      markRead: vi.fn().mockResolvedValue(undefined),
    };
    render(<NotificationInbox port={port} />);
    await screen.findByText("Aviso sintético");
    fireEvent.click(screen.getByRole("button", { name: "Marcar como lido" }));
    await waitFor(() => expect(screen.getByText("Aviso marcado como lido.")).toBeTruthy());
    expect(port.markRead).toHaveBeenCalledOnce();
  });
});
