import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="#caso">{children}</a>,
}));
vi.mock("@/components/ui/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({
    children,
    onClick,
    asChild,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    asChild?: boolean;
  }) =>
    asChild ? (
      <>{children}</>
    ) : (
      <button role="menuitem" onClick={onClick}>
        {children}
      </button>
    ),
}));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessListPage: mocks.list,
  useProcessResponsibles: () => ({ data: [] }),
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
  useCreateProcess: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => (
    <button onClick={() => onOpenChange(false)}>Fechar edição</button>
  ),
}));
vi.mock("@/modules/legal-process/components/NewCaseDialog", async () => {
  const { useState } = await import("react");
  return {
    NewCaseDialog: ({
      open,
      onOpenChange,
      onReviewList,
    }: {
      open: boolean;
      onOpenChange: (open: boolean) => void;
      onReviewList: () => Promise<unknown>;
    }) => {
      const [draft, setDraft] = useState("");
      if (!open) return null;
      return (
        <div>
          <input
            aria-label="Rascunho de teste"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button
            onClick={async () => {
              await onReviewList();
              onOpenChange(false);
            }}
          >
            Conferir lista
          </button>
        </div>
      );
    },
  };
});

afterEach(() => {
  cleanup();
  mocks.auth.permissions = [];
  mocks.list.mockReset();
});

describe("acesso à lista de casos", () => {
  it("preserva o rascunho ao editar outro caso e retomá-lo", async () => {
    mocks.auth.permissions = ["process.view", "process.create", "process.edit"];
    mocks.list.mockReturnValue({
      data: {
        items: [{ id: "caso", title: "Caso existente", status: "active", priority: "medium" }],
        total: 1,
      },
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: async () => ({ data: { items: [], total: 0 }, isError: false }),
    });
    render(<ProcessesListPage />);
    fireEvent.click(screen.getByRole("button", { name: "Novo caso" }));
    fireEvent.change(screen.getByLabelText("Rascunho de teste"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Conferir lista" }));
    await screen.findByRole("button", { name: "Retomar rascunho" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Editar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Fechar edição" }));
    fireEvent.click(screen.getByRole("button", { name: "Retomar rascunho" }));
    await waitFor(() => expect(screen.getByLabelText("Rascunho de teste")).toHaveValue("Rascunho"));
  });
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
