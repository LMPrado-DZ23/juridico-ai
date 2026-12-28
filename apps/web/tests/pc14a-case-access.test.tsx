import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProcessesListPage } from "../src/modules/legal-process/pages/ProcessesListPage";

const mocks = vi.hoisted(() => ({
  auth: {
    user: { id: "usuario" },
    profile: { company_id: "empresa" },
    loading: false,
    isAdmin: false,
    isAuthenticated: true,
    hasProfileError: false,
    permissions: [] as string[],
  },
  list: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => mocks.auth }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessListPage: mocks.list,
  useProcessResponsibles: () => ({ data: [] }),
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
  useCreateProcess: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: () => null,
}));
vi.mock("@/modules/legal-process/components/NewCaseDialog", () => ({ NewCaseDialog: () => null }));

afterEach(() => {
  cleanup();
  mocks.auth.permissions = [];
  mocks.list.mockReset();
});

describe("acesso à lista de casos", () => {
  it("não consulta nem oferece criação sem permissão de leitura", () => {
    render(<ProcessesListPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("não tem permissão");
    expect(mocks.list).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Novo caso" })).not.toBeInTheDocument();
  });

  it("mostra estado vazio e oculta criação para quem só consulta", () => {
    mocks.auth.permissions = ["process.view"];
    mocks.list.mockReturnValue({
      data: { items: [], total: 0 },
      isLoading: false,
      isError: false,
      isFetching: false,
    });
    render(<ProcessesListPage />);
    expect(screen.getByText("Nenhum processo autorizado foi encontrado.")).toBeVisible();
    expect(screen.getByRole("table", { name: "Casos autorizados da empresa" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Novo caso" })).not.toBeInTheDocument();
  });

  it("oferece criação com as permissões de leitura e criação", () => {
    mocks.auth.permissions = ["process.view", "process.create"];
    mocks.list.mockReturnValue({
      data: { items: [], total: 0 },
      isLoading: false,
      isError: false,
      isFetching: false,
    });
    render(<ProcessesListPage />);
    expect(screen.getByRole("button", { name: "Novo caso" })).toBeEnabled();
  });
});
