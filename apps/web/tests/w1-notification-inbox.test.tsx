import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotificationInbox, type InboxPort } from "@/modules/notifications/NotificationInbox";

afterEach(cleanup);

describe("caixa de notificações", () => {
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
