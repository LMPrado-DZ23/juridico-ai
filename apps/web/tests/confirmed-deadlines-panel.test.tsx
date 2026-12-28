import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  userId: "a",
  companyId: "b",
  canConfirm: true,
  error: false,
  total: 0,
  mutate: vi.fn(),
  data: [] as Array<{ id: string; due_date: string }>,
}));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => ({ ready: true, userId: state.userId, companyId: state.companyId }),
  useConfirmedDeadlines: (_caseId: string, offset: number) => ({
    query: {
      isSuccess: !state.error,
      isError: state.error,
      data: {
        items: offset < state.total ? state.data : [],
        total: state.total,
        can_confirm: state.canConfirm,
      },
    },
    action: { mutate: state.mutate, reset: vi.fn(), isPending: false },
  }),
}));
import { ConfirmedDeadlinesPanel } from "@/modules/legal-process/components/ConfirmedDeadlinesPanel";

beforeEach(() => {
  sessionStorage.clear();
  state.userId = "a";
  state.companyId = "b";
  state.canConfirm = true;
  state.error = false;
  state.total = 0;
  state.data = [];
  state.mutate.mockReset();
});

it("exige encerrar uma tentativa recuperada antes de criar outra", () => {
  const view = render(<ConfirmedDeadlinesPanel caseId="caso" />);
  fireEvent.change(screen.getByLabelText("Data do prazo"), { target: { value: "2027-03-15" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Confirmar prazo" }));
  view.unmount();
  render(<ConfirmedDeadlinesPanel caseId="caso" />);
  fireEvent.change(screen.getByLabelText("Data do prazo"), { target: { value: "2027-03-16" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Confirmar prazo" }));
  expect(state.mutate).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/encerre a tentativa recuperada/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Encerrar tentativa pendente" }));
  fireEvent.click(screen.getByRole("button", { name: "Confirmar prazo" }));
  expect(state.mutate).toHaveBeenCalledTimes(2);
});

it("avisa quando o navegador não permite guardar a tentativa", () => {
  const storage = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Storage indisponível");
  });
  try {
    render(<ConfirmedDeadlinesPanel caseId="caso" />);
    fireEvent.change(screen.getByLabelText("Data do prazo"), { target: { value: "2027-03-15" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar prazo" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/recarga está indisponível/);
  } finally {
    storage.mockRestore();
  }
});
afterEach(cleanup);

it("exige confirmação explícita e reutiliza a intenção na nova tentativa", () => {
  render(<ConfirmedDeadlinesPanel caseId="caso" />);
  const button = screen.getByRole("button", { name: "Confirmar prazo" });
  expect(button).toBeDisabled();
  fireEvent.change(screen.getByLabelText("Data do prazo"), { target: { value: "2027-03-15" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(button);
  fireEvent.click(button);
  expect(state.mutate.mock.calls[0]?.[0]).toEqual(state.mutate.mock.calls[1]?.[0]);
  expect(state.mutate.mock.calls[0]?.[0]).toMatchObject({ date: "2027-03-15" });
});

it("exige confirmação da revogação e respeita a permissão da interface", () => {
  state.data = [{ id: "prazo", due_date: "2027-03-15" }];
  state.total = 1;
  const view = render(<ConfirmedDeadlinesPanel caseId="caso" />);
  fireEvent.click(screen.getByRole("button", { name: "Revogar" }));
  expect(state.mutate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Confirmar revogação" }));
  expect(state.mutate).toHaveBeenCalledWith({ revoke: "prazo" }, expect.any(Object));
  state.canConfirm = false;
  view.rerender(<ConfirmedDeadlinesPanel caseId="caso" />);
  expect(screen.queryByRole("button", { name: "Confirmar prazo" })).toBeNull();
});

it("oculta ações se a reconsulta falhar mesmo com dados anteriores", () => {
  state.error = true;
  state.canConfirm = true;
  render(<ConfirmedDeadlinesPanel caseId="caso" />);
  expect(screen.queryByRole("button", { name: "Confirmar prazo" })).toBeNull();
});

it("retorna à página válida quando a última página deixa de existir", () => {
  state.total = 101;
  state.data = [{ id: "prazo", due_date: "2027-03-15" }];
  const view = render(<ConfirmedDeadlinesPanel caseId="caso" />);
  fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
  state.total = 100;
  view.rerender(<ConfirmedDeadlinesPanel caseId="caso" />);
  expect(screen.queryByRole("navigation", { name: "Páginas de prazos" })).toBeNull();
  expect(screen.getByText("15/03/2027")).toBeTruthy();
});

it("isola tentativas pendentes por pessoa, empresa e processo", () => {
  const view = render(<ConfirmedDeadlinesPanel caseId="caso" />);
  fireEvent.change(screen.getByLabelText("Data do prazo"), { target: { value: "2027-03-15" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Confirmar prazo" }));
  expect(screen.getByText(/tentativa de confirmação pendente/)).toBeTruthy();
  state.companyId = "outra";
  view.rerender(<ConfirmedDeadlinesPanel caseId="caso" />);
  expect(screen.queryByText(/tentativa de confirmação pendente/)).toBeNull();
  state.companyId = "b";
  state.userId = "outra";
  view.rerender(<ConfirmedDeadlinesPanel caseId="caso" />);
  expect(screen.queryByText(/tentativa de confirmação pendente/)).toBeNull();
  state.userId = "a";
  view.rerender(<ConfirmedDeadlinesPanel caseId="outro-caso" />);
  expect(screen.queryByText(/tentativa de confirmação pendente/)).toBeNull();
});
