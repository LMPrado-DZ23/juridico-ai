import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PricingPlanner } from "@/components/public/PricingPlanner";
import { formatCostPerCase, quotePricing } from "@/components/public/pricing-estimate";

afterEach(cleanup);

describe("planejamento de consulta de preços", () => {
  it("calcula apenas com configuração explicitamente aprovada", () => {
    // Quantidade sintética derivada para testar a divisão, sem tabela comercial.
    const testUnits = "unidades de teste".length;
    const config = {
      status: "aprovado" as const,
      currency: "BRL" as const,
      plans: {
        escritorio: [
          {
            minUsers: 1,
            monthlyCents: testUnits,
            additionalUserCents: testUnits,
            conditions: "Condição sintética de teste",
          },
        ],
      },
    };
    expect(quotePricing({ status: "em_definicao" }, "escritorio", 1, 1)).toBeNull();
    expect(quotePricing(config, "escritorio", 1, 1)?.centsPerCase).toBe(testUnits);
    expect(quotePricing(config, "escritorio", 2, 1)?.monthlyCents).toBe(testUnits * 2);
    expect(quotePricing(config, "ausente", 1, 1)).toBeNull();
    expect(quotePricing(config, "escritorio", 1, 0)).toBeNull();
    expect(quotePricing(config, "escritorio", 1, NaN)).toBeNull();
    expect(formatCostPerCase(1 / (testUnits + 1))).toMatch(/^</);
    render(<PricingPlanner pricing={config} />);
    expect(screen.getByText(/Estimativa de custo por caso/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Casos por mês"), { target: { value: "0" } });
    expect(screen.queryByText(/Estimativa de custo por caso/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Restaurar valores iniciais" }));
    expect(screen.getByLabelText("Casos por mês")).toHaveValue(1);
    expect(screen.getByLabelText("Perfil")).toHaveFocus();
    expect(screen.getByText(/Estimativa de custo por caso/)).toBeTruthy();
  });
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
  it("restaura perfil e quantidade após alterações", () => {
    render(<PricingPlanner />);
    const reset = screen.getByRole("button", {
      name: "Restaurar valores iniciais",
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "essencial" } });
    expect(reset.disabled).toBe(false);
    fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "volume" } });
    fireEvent.change(screen.getByLabelText("Usuários"), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(reset);
    expect((screen.getByLabelText("Perfil") as HTMLSelectElement).value).toBe("escritorio");
    expect((screen.getByLabelText("Usuários") as HTMLInputElement).value).toBe("1");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(reset.disabled).toBe(true);
    expect(screen.getByText(/Preços em definição/)).toBeTruthy();
  });
});
