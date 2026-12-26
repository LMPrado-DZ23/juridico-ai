import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  enabled: true,
  userId: "a",
  companyId: "company-a",
  ready: true,
  refetch: vi.fn(),
  acknowledge: vi.fn(),
}));
vi.mock("../src/modules/legal-process/services/process-service", () => ({
  get PROCESS_CONTRACT_HOMOLOGADO() {
    return state.enabled;
  },
}));
vi.mock("../src/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => ({
    userId: state.userId,
    companyId: state.companyId,
    ready: state.ready,
  }),
  useProcessReconciliation: () => ({ refetch: state.refetch, acknowledge: state.acknowledge }),
}));
import { ProcessReconciliationNotice } from "../src/modules/legal-process/pages/ProcessReconciliationNotice";
import { ApiClientError } from "@/services/api-client";

beforeEach(() => {
  state.enabled = true;
  state.userId = "a";
  state.companyId = "company-a";
  state.ready = true;
  state.refetch.mockReset();
  state.acknowledge.mockReset();
});
afterEach(cleanup);
describe("verificação explícita de operações", () => {
  it("não oferece ação sem contrato ou identidade", () => {
    state.enabled = false;
    const view = render(<ProcessReconciliationNotice />);
    expect(screen.queryByRole("button")).toBeNull();
    state.enabled = true;
    state.ready = false;
    view.rerender(<ProcessReconciliationNotice />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(state.refetch).not.toHaveBeenCalled();
  });
  it("mostra pendente e estados terminais somente após consulta", async () => {
    state.refetch.mockResolvedValue({
      isSuccess: true,
      data: [
        { operacao_id: "op-1", estado: "PENDENTE" },
        { operacao_id: "op-2", estado: "CONCLUIDO" },
        { operacao_id: "op-3", estado: "REJEITADO" },
      ],
    });
    render(<ProcessReconciliationNotice />);
    expect(state.refetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    await screen.findByText(/op-1 — Pendente/);
    expect(screen.getByText(/op-2 — Concluído pelo servidor/)).toBeTruthy();
    expect(screen.getByText(/op-3 — Rejeitado pelo servidor/)).toBeTruthy();
  });
  it("não declara sucesso sem resultado ou com acesso negado", async () => {
    state.refetch
      .mockResolvedValueOnce({ isSuccess: true, data: [] })
      .mockResolvedValueOnce({ isError: true, error: new ApiClientError("forbidden", "negado") });
    render(<ProcessReconciliationNotice />);
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    await screen.findByText(/Nenhum resultado verificável/);
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("alert")).toHaveTextContent(/não tem permissão/);
    expect(screen.queryByText(/Nenhum resultado verificável/)).toBeNull();
  });
  it("descarta resultado tardio após troca de identidade", async () => {
    let resolve!: (value: unknown) => void;
    state.refetch.mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const view = render(<ProcessReconciliationNotice />);
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    state.userId = "b";
    state.companyId = "company-b";
    view.rerender(<ProcessReconciliationNotice />);
    resolve({ isSuccess: true, data: [{ operacao_id: "privado-a", estado: "CONCLUIDO" }] });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Verificar resultado" })).toBeEnabled(),
    );
    expect(screen.queryByText(/privado-a/)).toBeNull();
  });
});

describe("reconhecimento de recibos", () => {
  it("reconhece somente o terminal e preserva pendentes", async () => {
    state.refetch.mockResolvedValue({
      isSuccess: true,
      data: [
        { operacao_id: "pendente", estado: "PENDENTE" },
        { operacao_id: "terminal", estado: "CONCLUIDO" },
        { operacao_id: "rejeitado", estado: "REJEITADO" },
      ],
    });
    state.acknowledge.mockResolvedValue(undefined);
    render(<ProcessReconciliationNotice />);
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    await screen.findByText(/pendente — Pendente/);
    expect(screen.queryByRole("button", { name: "Reconhecer recibo pendente" })).toBeNull();
    expect(screen.getByRole("button", { name: "Reconhecer recibo rejeitado" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reconhecer recibo terminal" }));
    await waitFor(() => expect(screen.queryByText(/terminal — Concluído/)).toBeNull());
    expect(state.acknowledge).toHaveBeenCalledExactlyOnceWith("terminal");
    expect(screen.getByText(/pendente — Pendente/)).toBeTruthy();
    expect(screen.getByText(/rejeitado — Rejeitado/)).toBeTruthy();
  });

  it("mantém o recibo se o reconhecimento falhar e permite tentar novamente", async () => {
    state.refetch.mockResolvedValue({
      isSuccess: true,
      data: [{ operacao_id: "terminal", estado: "REJEITADO" }],
    });
    state.acknowledge.mockRejectedValueOnce(new ApiClientError("forbidden", "negado"));
    render(<ProcessReconciliationNotice />);
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    const button = await screen.findByRole("button", { name: "Reconhecer recibo terminal" });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(/não tem permissão/);
    expect(screen.getByRole("button", { name: "Reconhecer recibo terminal" })).toBeEnabled();
  });

  it("bloqueia duplicação e descarta reconhecimento tardio após troca de identidade", async () => {
    let resolve!: () => void;
    state.refetch.mockResolvedValue({
      isSuccess: true,
      data: [{ operacao_id: "privado-a", estado: "CONCLUIDO" }],
    });
    state.acknowledge.mockReturnValue(
      new Promise<void>((done) => {
        resolve = done;
      }),
    );
    const view = render(<ProcessReconciliationNotice />);
    fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
    const button = await screen.findByRole("button", { name: "Reconhecer recibo privado-a" });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(state.acknowledge).toHaveBeenCalledTimes(1);
    state.userId = "b";
    state.companyId = "company-b";
    view.rerender(<ProcessReconciliationNotice />);
    resolve();
    await waitFor(() => expect(screen.queryByText(/privado-a/)).toBeNull());
  });
});
it("exige nova consulta quando o reconhecimento tem resultado incerto", async () => {
  state.refetch.mockResolvedValue({
    isSuccess: true,
    data: [{ operacao_id: "terminal", estado: "CONCLUIDO" }],
  });
  state.acknowledge.mockRejectedValueOnce(new ApiClientError("timeout", "tempo esgotado"));
  render(<ProcessReconciliationNotice />);
  fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
  fireEvent.click(await screen.findByRole("button", { name: "Reconhecer recibo terminal" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(/Verifique o resultado novamente/);
  expect(screen.getByRole("button", { name: "Reconhecer recibo terminal" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Reconhecer recibo terminal" })).toBeEnabled(),
  );
});

it("move o foco após reconhecimento e informa quando não restam recibos", async () => {
  state.refetch.mockResolvedValue({
    isSuccess: true,
    data: [
      { operacao_id: "a", estado: "CONCLUIDO" },
      { operacao_id: "b", estado: "REJEITADO" },
    ],
  });
  state.acknowledge.mockResolvedValue(undefined);
  render(<ProcessReconciliationNotice />);
  fireEvent.click(screen.getByRole("button", { name: "Verificar resultado" }));
  const first = await screen.findByRole("button", { name: "Reconhecer recibo a" });
  first.focus();
  fireEvent.click(first);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Reconhecer recibo b" })).toHaveFocus(),
  );
  fireEvent.click(screen.getByRole("button", { name: "Reconhecer recibo b" }));
  await screen.findByText("Todos os recibos apresentados foram reconhecidos.");
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Verificar resultado" })).toHaveFocus(),
  );
});
