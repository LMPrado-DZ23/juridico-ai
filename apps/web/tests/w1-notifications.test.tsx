import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  list: vi.fn(),
  preferences: vi.fn(),
  save: vi.fn(),
  read: vi.fn(),
  push: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => () => ({}) }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@/services/notifications", () => ({
  notifications: {
    list: mocks.list,
    preferences: mocks.preferences,
    savePreferences: mocks.save,
    markRead: mocks.read,
  },
  changePushSubscription: mocks.push,
}));
import { NotificationsPage } from "../src/routes/notificacoes";

const preferences = {
  tipos: [{ id: "prazo", rotulo: "Prazos", habilitado: true }],
  push_disponivel: false,
  chave_publica_push: null,
  inscricao_ativa: false,
};
let client: QueryClient;
beforeEach(() => {
  vi.resetAllMocks();
  client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  mocks.auth.mockReturnValue({
    user: { id: "u" },
    profile: { company_id: "c" },
    permissions: ["notificacoes.proprias"],
    loading: false,
  });
  mocks.list.mockResolvedValue({
    items: [
      {
        id: "n",
        titulo: "Atualização",
        descricao: "Aviso autorizado",
        criada_em: "2026-12-01T10:00:00Z",
        lida_em: null,
      },
    ],
    proximo_cursor: null,
  });
  mocks.preferences.mockResolvedValue(preferences);
  mocks.save.mockResolvedValue({
    ...preferences,
    tipos: [{ ...preferences.tipos[0], habilitado: false }],
  });
  mocks.read.mockResolvedValue({ confirmado: true });
});
afterEach(() => {
  cleanup();
  client.clear();
});
function mount() {
  return render(
    <QueryClientProvider client={client}>
      <NotificationsPage />
    </QueryClientProvider>,
  );
}

describe("central de notificações W1", () => {
  it("não consulta dados sem permissão", () => {
    mocks.auth.mockReturnValue({
      user: { id: "u" },
      profile: { company_id: "c" },
      permissions: [],
      loading: false,
    });
    mount();
    expect(screen.getByRole("alert")).toHaveTextContent("não possui permissão");
    expect(mocks.list).not.toHaveBeenCalled();
  });

  it("marca leitura e salva preferências confirmadas pelo servidor", async () => {
    mount();
    expect(await screen.findByText("Aviso autorizado")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Marcar como lida" }));
    await waitFor(() => expect(mocks.read).toHaveBeenCalledWith("n", expect.anything()));
    fireEvent.click(screen.getByRole("button", { name: "Preferências" }));
    const checkbox = await screen.findByRole("checkbox", { name: "Prazos" });
    fireEvent.click(checkbox);
    fireEvent.click(screen.getByRole("button", { name: "Salvar preferências" }));
    expect(await screen.findByText("Preferências salvas.")).toBeTruthy();
    expect(mocks.save.mock.calls[0]?.[0]).toEqual([{ id: "prazo", habilitado: false }]);
    expect(screen.getByText("Push indisponível até a homologação da integração.")).toBeTruthy();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("mostra indisponibilidade sem inventar avisos", async () => {
    mocks.list.mockRejectedValue(new Error("offline"));
    mount();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Aviso autorizado")).toBeNull();
  });
});
