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
  useProcessSubjects: () => ({
    data: [{ id: "assunto-a", name: "Cível sintético" }],
    isSuccess: true,
    isError: false,
    isLoading: false,
  }),
  useProcessResponsibles: () => ({
    data: [{ id: "responsavel-a", full_name: "Pessoa sintética" }],
    isSuccess: true,
    isError: false,
    isLoading: false,
  }),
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

afterEach(() => {
  cleanup();
  state.filters.mockClear();
});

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

it.each([
  { index: 1, value: "high", field: "priority" },
  { index: 2, value: "responsavel-a", field: "responsible_id" },
  { index: 3, value: "assunto-a", field: "subject" },
])("aplica e limpa a seleção de $field", ({ index, value, field }) => {
  render(<ProcessesListPage />);
  const select = screen.getAllByRole("combobox")[index]!;
  fireEvent.change(select, { target: { value } });
  expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ [field]: value });
  expect(screen.getByText("Nenhum processo corresponde aos filtros selecionados.")).toBeTruthy();
  fireEvent.change(select, { target: { value: "all" } });
  expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ [field]: undefined });
  expect(screen.getByText("Nenhum processo autorizado foi encontrado.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Limpar filtros" })).toBeNull();
});

it("aplica e limpa tribunal junto aos demais filtros disponíveis", () => {
  render(<ProcessesListPage />);
  const selects = screen.getAllByRole("combobox");
  fireEvent.change(selects[0]!, { target: { value: "active" } });
  fireEvent.change(selects[1]!, { target: { value: "high" } });
  fireEvent.change(selects[2]!, { target: { value: "responsavel-a" } });
  fireEvent.change(selects[3]!, { target: { value: "assunto-a" } });
  fireEvent.change(screen.getByLabelText("Filtrar por tribunal"), {
    target: { value: " TJ sintético " },
  });
  fireEvent.change(screen.getByLabelText("Buscar processos por título ou número"), {
    target: { value: " termo " },
  });
  expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({
    search: "termo",
    status: "active",
    priority: "high",
    responsible_id: "responsavel-a",
    court: "TJ sintético",
    subject: "assunto-a",
    deadline: undefined,
  });
  fireEvent.change(screen.getByLabelText("Data inicial"), { target: { value: "2027-03-15" } });
  fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
  expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({
    deadline: { prazo_confirmado_de: "2027-03-15" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
  expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({
    search: undefined,
    status: undefined,
    priority: undefined,
    responsible_id: undefined,
    court: undefined,
    subject: undefined,
    deadline: undefined,
  });
  expect(screen.getByText("Nenhum processo autorizado foi encontrado.")).toBeTruthy();
});
