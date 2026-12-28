import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => {
  class ClientError extends Error {
    constructor(readonly kind: string) {
      super("erro sintético");
    }
  }
  return { ClientError, error: null as unknown };
});
vi.mock("../src/modules/legal-process/services/process-service", () => ({
  PROCESS_CONTRACT_HOMOLOGADO: false,
}));
vi.mock("@/services/api-client", () => ({ ApiClientError: state.ClientError }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => ({ userId: "a", companyId: "empresa", ready: true }),
  useProcessListPage: () => ({
    data: { items: [{ id: "old", title: "Dado antigo" }], total: 1 },
    isLoading: false,
    isFetching: false,
    isError: true,
    error: state.error,
    refetch: vi.fn(),
  }),
  useProcess: () => ({
    data: { title: "Dado antigo" },
    isLoading: false,
    isError: true,
    error: state.error,
    refetch: vi.fn(),
  }),
  useProcessEvents: () => ({}),
  useProcessReminders: () => ({}),
  useProcessParties: () => ({}),
  useProcessFees: () => ({}),
  useProcessSubjects: () => ({ data: [], isSuccess: true, isError: false, isLoading: false }),
  useProcessResponsibles: () => ({ data: [] }),
  useArchiveProcess: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: () => null,
}));
vi.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "a" },
    profile: { id: "a", company_id: "empresa" },
    loading: false,
    isAuthenticated: true,
    hasProfileError: false,
  }),
}));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useParams: () => ({ processId: "id" }),
  useSearch: () => ({}),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
import { ProcessDetailsPage } from "../src/modules/legal-process/pages/ProcessDetailsPage";
import { ProcessesListPage } from "../src/modules/legal-process/pages/ProcessesListPage";
import {
  processQueryMessage,
  isUncertainProcessMutation,
} from "../src/modules/legal-process/pages/process-presentation";

afterEach(cleanup);
describe("estados de consulta de processos", () => {
  it.each([
    ["unavailable", /API de processos ainda n/],
    ["unauthorized", /sessão expirou ou mudou/],
    ["forbidden", /não tem permissão/],
    ["offline", /conectar ao servi/],
    ["server", /Não foi possível carregar/],
    ["invalid_response", /Não foi possível carregar/],
  ])("apresenta %s sem exibir dados antigos", (kind, message) => {
    state.error = new state.ClientError(kind);
    render(<ProcessesListPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByText("Dado antigo")).toBeNull();
  });
  it("distingue falhas de mutação com resultado incerto", () => {
    expect(isUncertainProcessMutation(new state.ClientError("timeout"))).toBe(true);
    expect(isUncertainProcessMutation(new state.ClientError("offline"))).toBe(true);
    expect(isUncertainProcessMutation(new state.ClientError("forbidden"))).toBe(false);
    expect(isUncertainProcessMutation(new state.ClientError("unavailable"))).toBe(false);
    expect(processQueryMessage(new Error("segredo"), "dados")).not.toContain("segredo");
  });
  it.each([
    ["unavailable", /Contrato da API indisponível/],
    ["forbidden", /não tem permissão/],
    ["unauthorized", /sessão expirou ou mudou/],
    ["server", /Não foi possível carregar/],
  ])("apresenta %s nos detalhes sem dados antigos", (kind, message) => {
    state.error = new state.ClientError(kind);
    render(<ProcessDetailsPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByText("Dado antigo")).toBeNull();
  });
});
