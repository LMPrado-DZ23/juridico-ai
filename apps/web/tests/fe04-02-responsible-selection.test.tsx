import React from "react";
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
vi.mock("@/components/ui/select", () => ({
  Select: ({
    value,
    onValueChange,
    disabled,
    children,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
    children: React.ReactNode;
  }) => {
    const items = React.Children.toArray(children);
    const trigger = items.find((item) => React.isValidElement(item) && item.type === Trigger) as
      React.ReactElement<{ "aria-label"?: string }> | undefined;
    const content = items.find((item) => React.isValidElement(item) && item.type === Content) as
      React.ReactElement<{ children: React.ReactNode }> | undefined;
    return (
      <select
        aria-label={trigger?.props["aria-label"]}
        value={value}
        disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)}
      >
        {content?.props.children}
      </select>
    );
  },
  SelectTrigger: Trigger,
  SelectContent: Content,
  SelectValue: () => null,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
}));
function Trigger(_: { "aria-label"?: string }) {
  return null;
}
function Content(_: { children: React.ReactNode }) {
  return null;
}

const pessoa = { id: "r", full_name: "Pessoa sintética" };
function catalogo(data: { id: string; full_name: string }[], isFetching = false) {
  mocks.responsibles.mockReturnValue({
    isSuccess: true,
    isLoading: false,
    isError: false,
    isFetching,
    data,
  });
}
function selecionar() {
  const view = render(<ProcessesListPage />);
  fireEvent.change(screen.getByLabelText("Filtrar por responsável"), { target: { value: "r" } });
  expect(mocks.list).toHaveBeenLastCalledWith(
    expect.objectContaining({ responsible_id: "r" }),
    "u:empresa",
  );
  return view;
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

describe("FE-04-02C seleção de responsável", () => {
  it("remove a seleção ausente em catálogo concluído e não consulta com o ID removido", () => {
    const { rerender } = selecionar();
    catalogo([{ id: "outro", full_name: "Outra pessoa" }]);
    rerender(<ProcessesListPage />);
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: undefined }),
      "u:empresa",
    );
    expect(screen.queryByRole("option", { name: pessoa.full_name })).not.toBeInTheDocument();
    catalogo([pessoa]);
    rerender(<ProcessesListPage />);
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: undefined }),
      "u:empresa",
    );
  });

  it("preserva o filtro durante falha, atualização e catálogo possivelmente truncado", () => {
    const { rerender } = selecionar();
    mocks.responsibles.mockReturnValue({
      isSuccess: false,
      isLoading: false,
      isError: true,
      refetch: vi.fn(),
    });
    rerender(<ProcessesListPage />);
    expect(
      screen.getByText(/Filtro de responsável ainda aplicado — Pessoa sintética/),
    ).toBeInTheDocument();
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: "r" }),
      "u:empresa",
    );
    catalogo([], true);
    rerender(<ProcessesListPage />);
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: "r" }),
      "u:empresa",
    );
    catalogo(
      Array.from({ length: 100 }, (_, index) => ({
        id: `outro-${index}`,
        full_name: `Pessoa ${index}`,
      })),
    );
    rerender(<ProcessesListPage />);
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsible_id: "r" }),
      "u:empresa",
    );
    expect(
      screen.getByText(/Filtro de responsável ainda aplicado — Pessoa sintética/),
    ).toBeInTheDocument();
    catalogo([pessoa]);
    rerender(<ProcessesListPage />);
    expect(screen.getByLabelText("Filtrar por responsável")).toHaveValue("r");
  });
});
