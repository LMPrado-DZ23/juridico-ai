import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProcessConfirmedDeadlineFilterSchema } from "@dz23/contracts";

const state = vi.hoisted(() => ({ enabled: false }));
vi.mock("../src/modules/legal-process/types/deadline-filter", () => ({
  get PROCESS_DEADLINE_CONTRACT_ENABLED() {
    return state.enabled;
  },
}));
import { ProcessDeadlineFilterNotice } from "../src/modules/legal-process/pages/ProcessDeadlineFilterNotice";

afterEach(cleanup);
beforeEach(() => {
  state.enabled = false;
});
describe("filtro de prazo confirmado", () => {
  it("explica o escopo humano e inclusivo do filtro aos usuários dos campos", () => {
    state.enabled = true;
    render(<ProcessDeadlineFilterNotice onChange={vi.fn()} />);
    const group = screen.getByRole("group", { name: "Prazo confirmado" });
    expect(group).toHaveAccessibleDescription(
      /datas são inclusivas.*confirmados por pessoa.*Sugestões e prazos revogados ficam de fora/i,
    );
    expect(screen.getByLabelText("Data inicial")).toHaveAttribute("type", "date");
    expect(screen.getByLabelText("Data final")).toHaveAttribute("type", "date");
  });
  it("informa indisponibilidade com contrato desligado", () => {
    const change = vi.fn();
    render(<ProcessDeadlineFilterNotice onChange={change} />);
    expect(screen.getByRole("status")).toHaveTextContent(/indisponível/);
    expect(screen.queryByLabelText("Data inicial")).toBeNull();
    expect(change).not.toHaveBeenCalled();
  });
  it.each([
    ["2028-02-29", "", { prazo_confirmado_de: "2028-02-29" }],
    ["", "2028-02-29", { prazo_confirmado_ate: "2028-02-29" }],
    [
      "2028-02-29",
      "2028-02-29",
      { prazo_confirmado_de: "2028-02-29", prazo_confirmado_ate: "2028-02-29" },
    ],
  ])("aplica limites opcionais inclusivos", (from, to, expected) => {
    state.enabled = true;
    const change = vi.fn();
    render(<ProcessDeadlineFilterNotice onChange={change} />);
    fireEvent.change(screen.getByLabelText("Data inicial"), { target: { value: from } });
    fireEvent.change(screen.getByLabelText("Data final"), { target: { value: to } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
    expect(change).toHaveBeenCalledWith(expected);
    fireEvent.click(screen.getByRole("button", { name: "Limpar prazo" }));
    expect(change).toHaveBeenLastCalledWith(undefined);
  });
  it("rejeita ausência de limites e ordem invertida", () => {
    state.enabled = true;
    const change = vi.fn();
    render(<ProcessDeadlineFilterNotice onChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Data inicial"), { target: { value: "2026-12-20" } });
    fireEvent.change(screen.getByLabelText("Data final"), { target: { value: "2026-12-19" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeTruthy();
  });
  it.each([
    "2026-02-29",
    "1900-02-29",
    "2026-13-01",
    "2026-04-31",
    "2026-1-01",
    "2026-01-01T00:00:00Z",
  ])("rejeita data civil inválida %s", (date) => {
    expect(
      ProcessConfirmedDeadlineFilterSchema.safeParse({ prazo_confirmado_de: date }).success,
    ).toBe(false);
  });
  it("limpa erros ao editar e preserva o filtro aplicado até confirmar", () => {
    state.enabled = true;
    const change = vi.fn();
    const applied = { prazo_confirmado_de: "2026-12-01" };
    render(<ProcessDeadlineFilterNotice value={applied} onChange={change} />);
    fireEvent.change(screen.getByLabelText("Data final"), { target: { value: "2026-11-30" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent(/Filtro aplicado — 2026-12-01/);
    fireEvent.change(screen.getByLabelText("Data final"), { target: { value: "2026-12-31" } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(/ainda não aplicadas/);
    fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
    expect(change).toHaveBeenCalledWith({
      prazo_confirmado_de: "2026-12-01",
      prazo_confirmado_ate: "2026-12-31",
    });
  });
});

it("descarta datas editadas sem alterar o filtro aplicado", () => {
  state.enabled = true;
  const change = vi.fn();
  render(
    <ProcessDeadlineFilterNotice value={{ prazo_confirmado_de: "2026-12-01" }} onChange={change} />,
  );
  fireEvent.change(screen.getByLabelText("Data final"), { target: { value: "2026-11-30" } });
  fireEvent.click(screen.getByRole("button", { name: "Aplicar prazo" }));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Descartar alterações de data" }));
  expect(screen.getByLabelText("Data inicial")).toHaveFocus();
  expect(screen.getByLabelText("Data inicial")).toHaveValue("2026-12-01");
  expect(screen.getByLabelText("Data final")).toHaveValue("");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(change).not.toHaveBeenCalled();
});
