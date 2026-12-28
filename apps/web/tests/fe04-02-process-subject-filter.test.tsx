import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  auth: vi.fn(),
  download: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessListPage: mocks.list,
  useProcessResponsibles: () => ({ data: [] }),
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
  useCreateProcess: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock("@/lib/csv", () => ({ downloadCsv: mocks.download }));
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
    children,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    children: React.ReactNode;
  }) => {
    const items = React.Children.toArray(children);
    const trigger = items.find((item) => React.isValidElement(item) && item.type === Trigger) as
      React.ReactElement<{ "aria-label": string }> | undefined;
    const content = items.find((item) => React.isValidElement(item) && item.type === Content) as
      React.ReactElement<{ children: React.ReactNode }> | undefined;
    return (
      <select
        aria-label={trigger?.props["aria-label"]}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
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
import React from "react";
function Trigger(_: { "aria-label"?: string }) {
  return null;
}
function Content(_: { children: React.ReactNode }) {
  return null;
}

const cases = [
  { id: "1", subject_id: "a", subject: { id: "a", name: "Cível" } },
  { id: "2", subject_id: "b", subject: { id: "b", name: "Trabalhista" } },
];
let total: number | null;
let fetching: boolean;
let loading: boolean;
let error: boolean;
let filtered: typeof cases | undefined;
beforeEach(() => {
  total = 2;
  fetching = false;
  loading = false;
  error = false;
  filtered = cases;
  mocks.auth.mockReturnValue({
    user: { id: "u" },
    profile: { company_id: "empresa" },
    loading: false,
  });
  mocks.list.mockImplementation((filters: { subject?: string }) => ({
    data: { items: filters.subject ? filtered : cases, total },
    isLoading: loading,
    isFetching: fetching,
    isError: error,
    refetch: vi.fn(),
  }));
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("FE-04-02 filtro de assunto", () => {
  it("preserva opções e rótulo durante consulta filtrada sem resultados", () => {
    const { rerender } = render(<ProcessesListPage />);
    fireEvent.change(screen.getByLabelText("Filtrar por assunto"), { target: { value: "a" } });
    filtered = undefined;
    fetching = true;
    rerender(<ProcessesListPage />);
    expect(screen.getByLabelText("Filtrar por assunto")).toHaveValue("a");
    expect(screen.getByRole("option", { name: "Cível" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Trabalhista" })).toBeInTheDocument();
    filtered = [];
    rerender(<ProcessesListPage />);
    expect(screen.getByLabelText("Filtrar por assunto")).toHaveValue("a");
  });

  it("bloqueia exportação com total desconhecido ou truncado", () => {
    total = null;
    const { rerender } = render(<ProcessesListPage />);
    expect(screen.getByText("Lista possivelmente incompleta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /exportar/i })).toBeDisabled();
    expect(mocks.download).not.toHaveBeenCalled();
    total = 1000;
    rerender(<ProcessesListPage />);
    expect(screen.getByRole("button", { name: /exportar/i })).toBeDisabled();
    expect(mocks.download).not.toHaveBeenCalled();
  });

  it("desabilita exportacao durante carregamento, atualizacao ou erro", () => {
    const { rerender } = render(<ProcessesListPage />);
    expect(screen.getByRole("button", { name: /exportar/i })).toBeEnabled();
    for (const state of ["loading", "fetching", "error"]) {
      loading = state === "loading";
      fetching = state === "fetching";
      error = state === "error";
      rerender(<ProcessesListPage />);
      expect(screen.getByRole("button", { name: /exportar/i })).toBeDisabled();
    }
  });

  it("descarta seleção ao trocar empresa", () => {
    const { rerender } = render(<ProcessesListPage />);
    fireEvent.change(screen.getByLabelText("Filtrar por assunto"), { target: { value: "a" } });
    mocks.auth.mockReturnValue({
      user: { id: "u" },
      profile: { company_id: "outra" },
      loading: false,
    });
    rerender(<ProcessesListPage />);
    expect(screen.getByLabelText("Filtrar por assunto")).not.toHaveValue("a");
  });
});
