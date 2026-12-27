import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";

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

import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

const originalScrollIntoView = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "scrollIntoView",
);
beforeAll(() => {
  if (!originalScrollIntoView) {
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
  }
});
afterEach(() => {
  cleanup();
  state.filters.mockClear();
});
afterAll(() => {
  if (!originalScrollIntoView) Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

it.each([
  { name: "Filtrar por status", option: "Ativo", field: "status", value: "active" },
  { name: "Filtrar por prioridade", option: "Urgente", field: "priority", value: "urgent" },
  {
    name: "Filtrar por responsável",
    option: "Pessoa sintética",
    field: "responsible_id",
    value: "responsavel-a",
  },
  { name: "Filtrar por assunto", option: "Cível sintético", field: "subject", value: "assunto-a" },
])(
  "opera $name pelo teclado e devolve o foco ao seletor",
  async ({ name, option, field, value }) => {
    render(<ProcessesListPage />);
    const trigger = screen.getByRole("combobox", { name });
    trigger.focus();
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const listbox = await screen.findByRole("listbox");
    const target = screen.getByRole("option", { name: option });
    expect(listbox).toContainElement(target);
    // A primeira opção é Todos. A seta seguinte alcança o primeiro valor do catálogo.
    const first = screen.getAllByRole("option")[0]!;
    await waitFor(() => expect(first).toHaveFocus());
    fireEvent.keyDown(first, { key: "ArrowDown" });
    await waitFor(() => expect(target).toHaveFocus());
    fireEvent.keyDown(target, { key: "Enter" });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(state.filters.mock.calls.at(-1)?.[0]).toMatchObject({ [field]: value });
  },
);
