import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PricingPlanner } from "@/components/public/PricingPlanner";

afterEach(cleanup);

describe("planejamento de consulta de preços", () => {
  it("atualiza o perfil e a quantidade sem divulgar valores", () => {
    render(<PricingPlanner />);
    fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "volume" } });
    fireEvent.change(screen.getByLabelText("Usuários"), { target: { value: "4" } });
    expect(screen.getByText("4 usuários informados")).toBeTruthy();
    expect(screen.getByText(/Preços em definição/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "essencial" } });
    expect((screen.getByLabelText("Usuários") as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByText("1 usuário informado")).toBeTruthy();
  });
  it("orienta correção de quantidade inválida", () => {
    render(<PricingPlanner />);
    fireEvent.change(screen.getByLabelText("Usuários"), { target: { value: "0" } });
    expect(screen.getByRole("alert").textContent).toContain("maior que zero");
    expect(screen.queryByText(/usuários informados/)).toBeNull();
  });
});
