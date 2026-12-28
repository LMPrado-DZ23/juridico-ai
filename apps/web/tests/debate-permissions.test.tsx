import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { authMock, listProcessesMock, onlineMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
  listProcessesMock: vi.fn(),
  onlineMock: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: authMock }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: onlineMock }));
vi.mock("../src/modules/legal-process/services/process-service", () => ({
  processService: { listProcesses: listProcessesMock },
}));

import { DebateRoomTab } from "../src/modules/legal-process/components/DebateRoomTab";
import { DebateListPage } from "../src/modules/legal-process/pages/DebateListPage";

describe("permissões da sala de debate", () => {
  it("não consulta processos antes da identidade nem sem permissão", async () => {
    listProcessesMock.mockReset().mockResolvedValue([]);
    const identity = {
      user: { id: "usuario-sintetico" },
      profile: { id: "usuario-sintetico", company_id: "empresa-sintetica" },
      isAuthenticated: true,
      hasProfileError: false,
    };
    authMock.mockReturnValue({ ...identity, loading: true, isAdmin: false, permissions: [] });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const page = () => (
      <QueryClientProvider client={client}>
        <DebateListPage />
      </QueryClientProvider>
    );
    const view = render(page());
    expect(screen.getByRole("status")).toHaveTextContent("Verificando permissão");
    expect(listProcessesMock).not.toHaveBeenCalled();
    authMock.mockReturnValue({ ...identity, loading: false, isAdmin: false, permissions: [] });
    view.rerender(page());
    expect(screen.getByText("Sem permissão")).toBeVisible();
    expect(listProcessesMock).not.toHaveBeenCalled();
    authMock.mockReturnValue({
      ...identity,
      loading: false,
      isAdmin: false,
      permissions: ["process.view"],
    });
    view.rerender(page());
    await waitFor(() => expect(listProcessesMock).toHaveBeenCalledTimes(1));
    view.unmount();
    client.clear();
  });

  it("mantém a sala bloqueada online e offline sem iniciar debate", () => {
    onlineMock.mockReturnValue(false);
    const view = render(<DebateRoomTab processId="caso-sintetico" />);
    expect(screen.getByText("Debate indisponível sem conexão")).toBeVisible();
    expect(screen.getByText("Debate planejado, ainda não homologado")).toBeVisible();
    onlineMock.mockReturnValue(true);
    view.rerender(<DebateRoomTab processId="caso-sintetico" />);
    expect(screen.queryByText("Debate indisponível sem conexão")).not.toBeInTheDocument();
    expect(screen.getByText("Debate planejado, ainda não homologado")).toBeVisible();
  });
});
