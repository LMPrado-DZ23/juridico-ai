import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const state = vi.hoisted(() => ({ filters: vi.fn() }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => ({ userId: "a", companyId: "empresa", ready: true }),
  useProcessListPage: (filters: unknown) => {
    state.filters(filters);
    return { data: { items: [], total: 0 }, isLoading: false, isError: false, isFetching: false };
  },
  useProcessSubjects: () => ({ data: [], isSuccess: true, isError: false, isLoading: false }),
  useProcessResponsibles: () => ({ data: [], isSuccess: true, isError: false, isLoading: false }),
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: () => null,
}));
vi.mock("@/components/ui/select", () => ({
  Select: ({
    value,
    onValueChange,
    children,
    disabled,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    children: ReactNode;
    disabled?: boolean;
  }) => (
    <select
      value={value || "all"}
      disabled={disabled}
      onChange={(event) => onValueChange(event.target.value)}
    >
      {children}
    </select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => (
    <option value={value}>{children}</option>
  ),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

afterEach(cleanup);

it("trata Todos como ausência de filtro na lista vazia", () => {
  render(<ProcessesListPage />);
  const selects = screen.getAllByRole("combobox");
  fireEvent.change(selects[0]!, { target: { value: "active" } });
  expect(screen.getByText("Nenhum processo corresponde aos filtros selecionados.")).toBeTruthy();
  fireEvent.change(selects[0]!, { target: { value: "all" } });
  expect(screen.getByText("Nenhum processo autorizado foi encontrado.")).toBeTruthy();
  expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ status: undefined });
  expect(screen.queryByRole("button", { name: "Limpar filtros" })).toBeNull();
});
