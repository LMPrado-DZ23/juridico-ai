import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  auth: vi.fn(),
  download: vi.fn(),
  subjects: vi.fn(),
  responsibles: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => {
    const { user, profile } = mocks.auth();
    return { userId: user?.id, companyId: profile?.company_id, ready: true };
  },
  useProcessListPage: mocks.list,
  useProcessSubjects: mocks.subjects,
  useProcessResponsibles: mocks.responsibles,
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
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
    disabled,
    children,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    disabled?: boolean;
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
        disabled={disabled}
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
  mocks.responsibles.mockReturnValue({
    isSuccess: true,
    isLoading: false,
    isError: false,
    data: [],
  });
  total = 2;
  fetching = false;
  loading = false;
  error = false;
  filtered = cases;
  mocks.subjects.mockReturnValue({
    isSuccess: true,
    isLoading: false,
    isError: false,
    data: [
      { id: "a", name: "Cível" },
      { id: "b", name: "Trabalhista" },
      { id: "c", name: "Tributário" },
    ],
  });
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
  it("usa o catálogo autorizado mesmo para assuntos ausentes da página de processos", () => {
    render(<ProcessesListPage />);
    expect(screen.getByRole("option", { name: "Tributário" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Filtrar por assunto"), { target: { value: "c" } });
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ subject: "c" }),
      "u:empresa",
    );
  });

  it("não fabrica opções a partir dos processos durante carga, erro ou indisponibilidade", () => {
    mocks.subjects.mockReturnValue({ isLoading: true, isSuccess: false, isError: false });
    const { rerender } = render(<ProcessesListPage />);
    expect(screen.getByText("Carregando assuntos.")).toBeInTheDocument();
    expect(screen.getByLabelText("Filtrar por assunto")).toBeDisabled();
    expect(screen.queryByRole("option", { name: "Cível" })).not.toBeInTheDocument();
    mocks.subjects.mockReturnValue({
      isLoading: false,
      isSuccess: false,
      isError: true,
      error: new Error("falha"),
      data: [{ id: "antigo", name: "Catálogo antigo" }],
    });
    rerender(<ProcessesListPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(/não foi possível carregar catálogo/i);
    expect(screen.queryByRole("option", { name: "Catálogo antigo" })).not.toBeInTheDocument();
    mocks.subjects.mockReturnValue({ isLoading: false, isSuccess: false, isError: false });
    rerender(<ProcessesListPage />);
    expect(screen.getByText("Catálogo de assuntos indisponível.")).toBeInTheDocument();
    expect(screen.getByLabelText("Filtrar por assunto")).toBeDisabled();
  });

  it("preserva a seleção autorizada durante recarga e a remove se o catálogo a revogar", () => {
    const { rerender } = render(<ProcessesListPage />);
    fireEvent.change(screen.getByLabelText("Filtrar por assunto"), { target: { value: "a" } });
    mocks.subjects.mockReturnValue({ isLoading: true, isSuccess: false, isError: false });
    rerender(<ProcessesListPage />);
    expect(screen.getByText("Filtro aplicado — Cível.")).toBeInTheDocument();
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ subject: "a" }),
      "u:empresa",
    );
    mocks.subjects.mockReturnValue({
      isLoading: false,
      isSuccess: true,
      isError: false,
      data: [{ id: "b", name: "Trabalhista" }],
    });
    rerender(<ProcessesListPage />);
    expect(mocks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ subject: undefined }),
      "u:empresa",
    );
    expect(screen.queryByRole("option", { name: "Cível" })).not.toBeInTheDocument();
  });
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

describe("catálogo de responsáveis acessível", () => {
  it("comunica carga, falha e permite tentar novamente", () => {
    const refetch = vi.fn();
    mocks.responsibles.mockReturnValue({ isLoading: true, isSuccess: false, isError: false });
    const view = render(<ProcessesListPage />);
    expect(screen.getByText("Carregando responsáveis.")).toHaveAttribute("role", "status");
    expect(screen.getByLabelText("Filtrar por responsável")).toBeDisabled();
    mocks.responsibles.mockReturnValue({
      isLoading: false,
      isSuccess: false,
      isError: true,
      refetch,
    });
    view.rerender(<ProcessesListPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(/Catálogo de responsáveis indisponível/);
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente responsáveis" }));
    expect(refetch).toHaveBeenCalledOnce();
    mocks.responsibles.mockReturnValue({
      isLoading: false,
      isSuccess: true,
      isError: false,
      data: [{ id: "r", full_name: "Pessoa sintética" }],
    });
    view.rerender(<ProcessesListPage />);
    expect(screen.getByLabelText("Filtrar por responsável")).toBeEnabled();
    expect(screen.getByRole("option", { name: "Pessoa sintética" })).toBeInTheDocument();
  });
});
