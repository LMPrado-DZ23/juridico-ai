import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

const mocks = vi.hoisted(() => ({ list: vi.fn(), responsibles: vi.fn() }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => ({ userId: "u", companyId: "empresa", ready: true }),
  useProcessListPage: mocks.list,
  useProcessResponsibles: mocks.responsibles,
  useProcessSubjects: () => ({ isSuccess: true, data: [] }),
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: () => null,
}));
vi.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

const pessoa = { id: "r", full_name: "Pessoa sintética" };
function catalogo(data: { id: string; full_name: string }[]) {
  mocks.responsibles.mockReturnValue({ isSuccess: true, isLoading: false, isError: false, data });
}
function selecionar() {
  const view = render(<ProcessesListPage />);
  const trigger = screen.getByRole("combobox", { name: "Filtrar por responsável" });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.keyDown(screen.getByRole("option", { name: pessoa.full_name }), { key: "Enter" });
  expect(mocks.list).toHaveBeenLastCalledWith(
    expect.objectContaining({ responsible_id: "r" }),
    "u:empresa",
  );
  return { ...view, trigger };
}
beforeEach(() => {
  catalogo([pessoa]);
  mocks.list.mockReturnValue({
    data: { items: [], total: 0 },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("FE-04-02C-R1 Select de responsável", () => {
  it("identifica e permite remover a seleção durante erro do catálogo", () => {
    const { rerender, trigger } = selecionar();
    mocks.responsibles.mockReturnValue({
      isSuccess: false,
      isLoading: false,
      isError: true,
      refetch: vi.fn(),
    });
    rerender(<ProcessesListPage />);
    expect(trigger).toHaveTextContent(pessoa.full_name);
    expect(trigger).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Remover filtro de responsável" }));
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: undefined }),
      "u:empresa",
    );
    expect(trigger).not.toHaveTextContent(pessoa.full_name);
  });

  it("mantém o nome no Select quando a resposta pode estar truncada", () => {
    const { rerender, trigger } = selecionar();
    catalogo(
      Array.from({ length: 100 }, (_, index) => ({
        id: `outro-${index}`,
        full_name: `Pessoa ${index}`,
      })),
    );
    rerender(<ProcessesListPage />);
    expect(trigger).toHaveTextContent(pessoa.full_name);
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: "r" }),
      "u:empresa",
    );
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(
      screen.getByRole("option", { name: /Pessoa sintética \(selecionado\)/ }),
    ).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Remover filtro de responsável" }));
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: undefined }),
      "u:empresa",
    );
  });
});
